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

async function fetchJsonWithTimeout(url, timeoutMs = 4500) {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const response = await fetch(url, {
      signal: controller ? controller.signal : undefined,
      headers: { Accept: 'application/json' },
    });
    if (timer) clearTimeout(timer);
    if (!response.ok) return null;
    return await response.json();
  } catch (err) {
    if (timer) clearTimeout(timer);
    return null;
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

  const apiKey = process.env.DATA_GOV_IN_API_KEY;
  const resolvedState = state === 'Delhi NCR' ? 'NCT of Delhi' : state;
  const resolvedDistrict = district || market.replace(/\s*(APMC|Mandi)\s*/gi, '').trim();

  if (apiKey && apiKey.trim() !== '') {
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
      const [todayFeed, yesterdayFeed] = await Promise.all([
        fetchJsonWithTimeout(currentUrl, 4500),
        fetchJsonWithTimeout(buildVarietyUrl(yesterdayStr), 4500),
      ]);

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

      // Today's uploads take precedence over yesterday's entries for the same commodity+variety
      addRecords(todayFeed?.records);
      addRecords(yesterdayFeed?.records);

      // 2. If both today & yesterday are empty (e.g. weekend/holiday), check 2 & 3 days ago
      let fallbackArrival = '';
      if (combined.length === 0) {
        for (const daysAgo of [2, 3]) {
          const dateStr = formatIstDateDdMmYyyy(daysAgo);
          const olderFeed = await fetchJsonWithTimeout(buildVarietyUrl(dateStr), 4500);
          if (olderFeed?.records?.length > 0) {
            addRecords(olderFeed.records);
            fallbackArrival = dateStr.replace(/-/g, '/');
            break;
          }
        }
      }

      if (combined.length > 0) {
        res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');
        return res.status(200).json({
          source: 'live_data_gov_in',
          dataset: todayFeed?.records?.length > 0 ? 'current_plus_recent_daily' : 'variety_wise_daily',
          market,
          district: resolvedDistrict,
          state: resolvedState,
          arrivalDate: combined[0]?.arrival_date || fallbackArrival || formatIstDateDdMmYyyy(0).replace(/-/g, '/'),
          records: combined,
          total: combined.length,
        });
      }
    } catch (err) {
      console.warn('Live data.gov.in fetch failed, falling back to local APMC store:', err.message);
    }
  }

  // Fallback out-of-the-box response when no key is set or district has no recent upload
  res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');
  return res.status(200).json({
    source: 'sample_apmc_feed',
    market,
    district: resolvedDistrict,
    state: resolvedState,
    records: [],
    info: 'Using APMC reference database. Configure DATA_GOV_IN_API_KEY in Vercel/server env to enable live Agmarknet feeds.',
  });
}
