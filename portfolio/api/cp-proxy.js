/**
 * Optional Vercel Serverless Function (/api/cp-proxy)
 * Note: LeetCode GraphQL and CodeChef pages have no stable public unauthenticated API
 * and may block or rate-limit requests. Always fall back to static src/data/cpData.js.
 */
export default async function handler(req, res) {
  const { platform = 'leetcode', username = 'Somil_Raghu7719' } = req.query || {};

  try {
    if (platform === 'codeforces') {
      const response = await fetch(
        `https://codeforces.com/api/user.info?handles=${encodeURIComponent(username)}`
      );
      const data = await response.json();
      return res.status(200).json({ ok: true, source: 'live', data });
    }

    return res.status(200).json({
      ok: false,
      source: 'static-fallback',
      note: 'LeetCode/CodeChef live scraping is unsupported cleanly; use static cpData.js.',
    });
  } catch (error) {
    return res.status(200).json({
      ok: false,
      source: 'static-fallback',
      error: error.message,
    });
  }
}
