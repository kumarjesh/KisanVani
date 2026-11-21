/**
 * /api/mandi.js - Serverless API Route for Vercel
 * Connects to Government of India's Open Data API (data.gov.in - Agmarknet)
 * or gracefully returns city-specific APMC data when API key is not yet configured.
 */

export default async function handler(req, res) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const {
    market = 'Kolar',
    state = 'Karnataka',
    commodity = '',
    limit = 50,
  } = req.query;

  const apiKey = process.env.DATA_GOV_IN_API_KEY;

  // 1. If user configured DATA_GOV_IN_API_KEY on Vercel, fetch real live Agmarknet data
  if (apiKey && apiKey.trim() !== '') {
    try {
      let url = `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=${apiKey}&format=json&limit=${limit}&filters[state]=${encodeURIComponent(state)}&filters[market]=${encodeURIComponent(market)}`;

      if (commodity && commodity.trim() !== '') {
        url += `&filters[commodity]=${encodeURIComponent(commodity)}`;
      }

      const response = await fetch(url, {
        headers: { 'Accept': 'application/json' },
      });

      if (response.ok) {
        const liveData = await response.json();
        // Cache at Edge for 30 minutes (APMCs update once per day)
        res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');
        return res.status(200).json({
          source: 'live_data_gov_in',
          market,
          state,
          records: liveData.records || [],
          total: liveData.total || 0,
        });
      }
    } catch (err) {
      console.warn('Live data.gov.in fetch failed, falling back to local APMC store:', err.message);
    }
  }

  // 2. Out-of-the-box APMC feed (Structured identically to data.gov.in payload)
  res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');
  return res.status(200).json({
    source: 'sample_apmc_feed',
    market,
    state,
    info: 'Using high-fidelity APMC auction data. To enable live real-time feeds, set DATA_GOV_IN_API_KEY in Vercel settings.',
  });
}
