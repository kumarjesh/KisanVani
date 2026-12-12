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

const DISTRICT_ALIASES = {
  ballari: 'Bellary',
  'bengaluru urban': 'Bengaluru',
  'bangalore urban': 'Bengaluru',
  bangalore: 'Bengaluru',
  hubballi: 'Dharwad',
  hubli: 'Dharwad',
  belgaum: 'Belagavi',
  mysore: 'Mysuru',
  gulbarga: 'Kalaburagi',
  bijapur: 'Vijayapura',
};

function resolveAgmarknetDistrict(districtParam = '', marketParam = '') {
  const raw = (districtParam || marketParam.replace(/\s*(APMC|Mandi)\s*/gi, '')).trim();
  const cleaned = raw.replace(/\s+district$/i, '').trim();
  const alias = DISTRICT_ALIASES[cleaned.toLowerCase()];
  return alias || cleaned;
}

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

function normalizeRecordsList(rawList = []) {
  const out = [];
  const seen = new Set();
  for (const r of rawList) {
    const norm = normalizeRecord(r);
    if (norm.modal_price <= 0) continue;
    const k = `${norm.market.toLowerCase()}|${norm.commodity.toLowerCase()}|${norm.variety.toLowerCase()}`;
    if (!seen.has(k)) {
      seen.add(k);
      out.push(norm);
    }
  }
  return out;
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
    mode = 'live',
    days = 7,
  } = req.query || {};

  const rawApiKey = process.env.DATA_GOV_IN_API_KEY;
  const apiKey = rawApiKey ? rawApiKey.trim().replace(/^["']|["']$/g, '') : '';
  const hasApiKey = Boolean(apiKey && !apiKey.includes('your_data_gov_in'));

  const resolvedState = state === 'Delhi NCR' ? 'NCT of Delhi' : state;
  const resolvedDistrict = resolveAgmarknetDistrict(district, market);
  const diagnostics = {
    hasApiKey,
    keyLength: apiKey.length,
    region: process.env.VERCEL_REGION || 'local',
    todayCheck: null,
    yesterdayCheck: null,
  };

  if (hasApiKey) {
    try {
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
          `&filters[State]=${encodeURIComponent(resolvedState)}`;
        if (resolvedDistrict) {
          u += `&filters[District]=${encodeURIComponent(resolvedDistrict)}`;
        }
        u += `&filters[Arrival_Date]=${encodeURIComponent(dateStr)}`;
        if (commodity && commodity.trim() !== '') {
          u += `&filters[Commodity]=${encodeURIComponent(commodity)}`;
        }
        return u;
      };

      // Mode: 7-day / multi-day authentic Agmarknet price history
      if (mode === 'history') {
        const dayCount = Math.min(Math.max(Number(days) || 7, 3), 14);
        const dayOffsets = Array.from({ length: dayCount }, (_, i) => i);
        const [todayCurrentRes, ...varietyDayResponses] = await Promise.all([
          fetchJsonWithStatus(currentUrl, 8000),
          ...dayOffsets.map((dAgo) => fetchJsonWithStatus(buildVarietyUrl(formatIstDateDdMmYyyy(dAgo)), 8000)),
        ]);

        const points = [];
        // Process chronological oldest -> newest
        for (let idx = dayOffsets.length - 1; idx >= 0; idx -= 1) {
          const dAgo = dayOffsets[idx];
          const expectedDateSlash = formatIstDateDdMmYyyy(dAgo).replace(/-/g, '/');
          let rawRows = varietyDayResponses[idx]?.data?.records || [];
          if (idx === 0 && rawRows.length === 0 && todayCurrentRes.data?.records?.length > 0) {
            rawRows = todayCurrentRes.data.records;
          }
          const normalized = normalizeRecordsList(rawRows);
          if (normalized.length === 0) continue;

          const avgModal = Math.round(
            normalized.reduce((s, r) => s + r.modal_price, 0) / normalized.length
          );
          const minPrice = Math.min(...normalized.map((r) => r.min_price || r.modal_price));
          const maxPrice = Math.max(...normalized.map((r) => r.max_price || r.modal_price));
          const rep = normalized[0];
          points.push({
            date: rep.arrival_date || expectedDateSlash,
            modal_price: avgModal,
            min_price: minPrice,
            max_price: maxPrice,
            market: rep.market,
            variety: rep.variety,
            grade: rep.grade,
          });
        }

        if (points.length > 0) {
          res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');
          return res.status(200).json({
            source: 'live_data_gov_in',
            mode: 'history',
            district: resolvedDistrict,
            state: resolvedState,
            commodity,
            points,
            totalDays: points.length,
          });
        }
      } else {
        // Live current auction + prior days in parallel to compute genuine day-over-day delta
        const day1Str = formatIstDateDdMmYyyy(1);
        const day2Str = formatIstDateDdMmYyyy(2);
        const [todayRes, yesterdayRes, day2Res] = await Promise.all([
          fetchJsonWithStatus(currentUrl, 8000),
          fetchJsonWithStatus(buildVarietyUrl(day1Str), 8000),
          fetchJsonWithStatus(buildVarietyUrl(day2Str), 8000),
        ]);

        const todayNorm = normalizeRecordsList(todayRes.data?.records);
        const day1Norm = normalizeRecordsList(yesterdayRes.data?.records);
        const day2Norm = normalizeRecordsList(day2Res.data?.records);

        diagnostics.todayCheck = todayRes.error || `ok(${todayNorm.length})`;
        diagnostics.yesterdayCheck = yesterdayRes.error || `ok(${day1Norm.length})`;
        diagnostics.day2Check = day2Res.error || `ok(${day2Norm.length})`;

        const combined = [];
        const seenKey = new Set();
        const mergeIntoCombined = (list) => {
          for (const item of list) {
            const k = `${item.market.toLowerCase()}|${item.commodity.toLowerCase()}|${item.variety.toLowerCase()}`;
            if (!seenKey.has(k)) {
              seenKey.add(k);
              combined.push(item);
            }
          }
        };

        mergeIntoCombined(todayNorm);
        mergeIntoCombined(day1Norm);

        let previousDayRecords = [];
        let prevArrivalDate = '';

        if (todayNorm.length > 0) {
          previousDayRecords = day1Norm.length > 0 ? day1Norm : day2Norm;
          prevArrivalDate = (day1Norm[0]?.arrival_date || day2Norm[0]?.arrival_date) || '';
        } else if (day1Norm.length > 0) {
          previousDayRecords = day2Norm;
          prevArrivalDate = day2Norm[0]?.arrival_date || '';
        }

        // If today & yesterday both empty (e.g. holiday / Sunday), populate from day2 or day3
        let fallbackArrival = '';
        if (combined.length === 0) {
          if (day2Norm.length > 0) {
            mergeIntoCombined(day2Norm);
            fallbackArrival = day2Str.replace(/-/g, '/');
            const day3Res = await fetchJsonWithStatus(buildVarietyUrl(formatIstDateDdMmYyyy(3)), 8000);
            const day3Norm = normalizeRecordsList(day3Res.data?.records);
            previousDayRecords = day3Norm;
            prevArrivalDate = day3Norm[0]?.arrival_date || '';
          } else {
            for (const daysAgo of [3, 4]) {
              const dateStr = formatIstDateDdMmYyyy(daysAgo);
              const olderRes = await fetchJsonWithStatus(buildVarietyUrl(dateStr), 8000);
              const olderNorm = normalizeRecordsList(olderRes.data?.records);
              diagnostics[`daysAgo_${daysAgo}`] = olderRes.error || `ok(${olderNorm.length})`;
              if (olderNorm.length > 0) {
                mergeIntoCombined(olderNorm);
                fallbackArrival = dateStr.replace(/-/g, '/');
                break;
              }
            }
          }
        }

        if (combined.length > 0) {
          res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');
          return res.status(200).json({
            source: 'live_data_gov_in',
            dataset: todayNorm.length > 0 ? 'current_plus_recent_daily' : 'variety_wise_daily',
            market,
            district: resolvedDistrict,
            state: resolvedState,
            arrivalDate: combined[0]?.arrival_date || fallbackArrival || formatIstDateDdMmYyyy(0).replace(/-/g, '/'),
            prevArrivalDate,
            records: combined,
            previousDayRecords,
            total: combined.length,
          });
        }
      }
    } catch (err) {
      diagnostics.exception = err?.message || 'unexpected_error';
      console.warn('Live data.gov.in fetch failed, falling back to local APMC store:', err.message);
    }
  }

  // Fallback out-of-the-box response when key is unset or upstream returned 0 rows/error
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    source: 'sample_apmc_feed',
    mode,
    market,
    district: resolvedDistrict,
    state: resolvedState,
    records: [],
    previousDayRecords: [],
    points: [],
    diagnostics,
    info: hasApiKey
      ? 'Upstream data.gov.in returned no matching records or timed out; serving reference APMC rates.'
      : 'Using APMC reference database. Configure DATA_GOV_IN_API_KEY in Vercel/server env to enable live Agmarknet feeds.',
  });
}
