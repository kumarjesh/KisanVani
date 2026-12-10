/**
 * /api/mandi.js - Serverless API Route for Vercel & local Vite middleware
 * Connects to Government of India's Open Data API (data.gov.in - Agmarknet):
 *  1) Current Daily Price dataset (9ef84268-d588-465a-a308-a864a43d0070) for today's live uploads
 *  2) Variety-wise Daily Market Prices dataset (35985678-0d79-46b4-9ed6-6f13308a1d24) for recent verified auction days
 * Merges today's early uploads with the most recent full auction day so commodities
 * not yet uploaded at morning open still receive verified recent Agmarknet rates.
 * Gracefully falls back when DATA_GOV_IN_API_KEY is not configured.
 */

const CURRENT_RESOURCE_ID = '9ef84268-d588-465a-a308-a864a43d0070';
const VARIETY_RESOURCE_ID = '35985678-0d79-46b4-9ed6-6f13308a1d24';

function formatIstDateDdMmYyyy(daysAgo = 0) {
  const now = new Date();
  const istMs = now.getTime() + 5.5 * 60 * 60 * 1000 - daysAgo * 24 * 60 * 60 * 1000;
  const d = new Date(istMs);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = d.getUTCFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

function normalizeRecord(raw) {
  return {
    state: String(raw.state ?? raw.State ?? '').trim(),
    district: String(raw.district ?? raw.District ?? '').trim(),
    market: String(raw.market ?? raw.Market ?? '').trim(),
    commodity: String(raw.commodity ?? raw.Commodity ?? '').trim(),
    variety: String(raw.variety ?? raw.Variety ?? 'FAQ').trim(),
    grade: String(raw.grade ?? raw.Grade ?? 'FAQ').trim(),
    arrival_date: String(raw.arrival_date ?? raw.Arrival_Date ?? '').trim(),
    min_price: Number(raw.min_price ?? raw.Min_Price ?? 0) || 0,
    max_price: Number(raw.max_price ?? raw.Max_Price ?? 0) || 0,
    modal_price: Number(raw.modal_price ?? raw.Modal_Price ?? 0) || 0,
  };
}

async function fetchJsonWithStatus(url, timeoutMs = 8000) {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const response = await fetch(url, {
      signal: controller ? controller.signal : undefined,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'KisanVani-AgriVoice/1.0',
      },
    });
    if (timer) clearTimeout(timer);
    if (!response.ok) {
      return { ok: false, status: response.status, error: `HTTP ${response.status}`, data: null };
    }
    const data = await response.json();
    return {
      ok: true,
      status: response.status,
      error: data?.status === 'error' ? data?.message || 'api_error' : null,
      data,
    };
  } catch (err) {
    if (timer) clearTimeout(timer);
    return { ok: false, status: 0, error: err?.name === 'AbortError' ? 'timeout' : err?.message || 'fetch_error', data: null };
  }
}

export default async function handler(req, res) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const {
    market = 'Kolar',
    state = 'Karnataka',
    district = '',
    commodity = '',
    limit = 100,
  } = req.query || {};

  const rawApiKey = process.env.DATA_GOV_IN_API_KEY;
  const apiKey = rawApiKey ? rawApiKey.trim().replace(/^["']|["']$/g, '') : '';
  const hasApiKey = Boolean(apiKey && !apiKey.includes('your_data_gov_in'));

  const resolvedState = state === 'Delhi NCR' ? 'NCT of Delhi' : state;
  const resolvedDistrict = district || market.replace(/\s*(APMC|Mandi)\s*/gi, '').trim();
  const diagnostics = {
    hasApiKey,
    keyLength: apiKey.length,
    region: process.env.VERCEL_REGION || 'local',
    todayCheck: null,
    yesterdayCheck: null,
  };

  if (hasApiKey) {
    try {
      // 1. Query today's Current Daily Price feed AND yesterday's full Variety-wise feed in parallel
      let currentUrl =
        `https://api.data.gov.in/resource/${CURRENT_RESOURCE_ID}` +
        `?api-key=${apiKey}&format=json&limit=${limit}` +
        `&filters[state.keyword]=${encodeURIComponent(resolvedState)}`;
      if (resolvedDistrict) {
        currentUrl += `&filters[district]=${encodeURIComponent(resolvedDistrict)}`;
      }
      if (commodity && commodity.trim() !== '') {
        currentUrl += `&filters[commodity]=${encodeURIComponent(commodity)}`;
      }

      const buildVarietyUrl = (dateStr) => {
        let u =
          `https://api.data.gov.in/resource/${VARIETY_RESOURCE_ID}` +
          `?api-key=${apiKey}&format=json&limit=${limit}` +
          `&filters[State]=${encodeURIComponent(resolvedState)}` +
          `&filters[District]=${encodeURIComponent(resolvedDistrict)}` +
          `&filters[Arrival_Date]=${encodeURIComponent(dateStr)}`;
        if (commodity && commodity.trim() !== '') {
          u += `&filters[Commodity]=${encodeURIComponent(commodity)}`;
        }
        return u;
      };

      const yesterdayStr = formatIstDateDdMmYyyy(1);
      const [todayRes, yesterdayRes] = await Promise.all([
        fetchJsonWithStatus(currentUrl, 8000),
        fetchJsonWithStatus(buildVarietyUrl(yesterdayStr), 8000),
      ]);

      diagnostics.todayCheck = todayRes.error || `ok(${todayRes.data?.records?.length ?? 0})`;
      diagnostics.yesterdayCheck = yesterdayRes.error || `ok(${yesterdayRes.data?.records?.length ?? 0})`;

      const combined = [];
      const seenKey = new Set();

      const addRecords = (rawList = []) => {
        for (const r of rawList) {
          const norm = normalizeRecord(r);
          if (norm.modal_price <= 0) continue;
          const k = `${norm.market.toLowerCase()}|${norm.commodity.toLowerCase()}|${norm.variety.toLowerCase()}`;
          if (!seenKey.has(k)) {
            seenKey.add(k);
            combined.push(norm);
          }
        }
      };

      addRecords(todayRes.data?.records);
      addRecords(yesterdayRes.data?.records);

      // 2. If both today & yesterday are empty (e.g. weekend/holiday), check 2 & 3 days ago
      let fallbackArrival = '';
      if (combined.length === 0) {
        for (const daysAgo of [2, 3]) {
          const dateStr = formatIstDateDdMmYyyy(daysAgo);
          const olderRes = await fetchJsonWithStatus(buildVarietyUrl(dateStr), 8000);
          diagnostics[`daysAgo_${daysAgo}`] = olderRes.error || `ok(${olderRes.data?.records?.length ?? 0})`;
          if (olderRes.data?.records?.length > 0) {
            addRecords(olderRes.data.records);
            fallbackArrival = dateStr.replace(/-/g, '/');
            break;
          }
        }
      }

      if (combined.length > 0) {
        res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');
        return res.status(200).json({
          source: 'live_data_gov_in',
          dataset: todayRes.data?.records?.length > 0 ? 'current_plus_recent_daily' : 'variety_wise_daily',
          market,
          district: resolvedDistrict,
          state: resolvedState,
          arrivalDate: combined[0]?.arrival_date || fallbackArrival || formatIstDateDdMmYyyy(0).replace(/-/g, '/'),
          records: combined,
          total: combined.length,
        });
      }
    } catch (err) {
      diagnostics.exception = err?.message || 'unexpected_error';
      console.warn('Live data.gov.in fetch failed, falling back to local APMC store:', err.message);
    }
  }

  // Fallback out-of-the-box response when key is unset or upstream returned 0 rows/error
  res.setHeader('Cache-Control', 's-maxage=120');
  return res.status(200).json({
    source: 'sample_apmc_feed',
    market,
    district: resolvedDistrict,
    state: resolvedState,
    records: [],
    diagnostics,
    info: hasApiKey
      ? 'Upstream data.gov.in returned no matching records or timed out; serving reference APMC rates.'
      : 'Using APMC reference database. Configure DATA_GOV_IN_API_KEY in Vercel/server env to enable live Agmarknet feeds.',
  });
}
