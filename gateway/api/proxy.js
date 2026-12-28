// Vercel Serverless Function: Routing proxy ke backend VPS (Tailscale/Nginx/HTTPS)
const ALLOWED_METHODS = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']);

module.exports = async function handler(req, res) {
  const backendBase = (process.env.BACKEND_URL || '').replace(/\/$/, '');
  if (!backendBase) {
    return res.status(500).json({
      success: false,
      message: 'BACKEND_URL belum dikonfigurasi pada gateway'
    });
  }

  if (!ALLOWED_METHODS.has(req.method)) {
    return res.status(405).json({ success: false, message: 'Method tidak diizinkan' });
  }

  const targetUrl = `${backendBase}${req.url}`;

  const forwardHeaders = {};
  if (req.headers['content-type']) forwardHeaders['content-type'] = req.headers['content-type'];
  if (req.headers.authorization) forwardHeaders.authorization = req.headers.authorization;
  if (req.headers['x-forwarded-for']) {
    forwardHeaders['x-forwarded-for'] = req.headers['x-forwarded-for'];
  }
  forwardHeaders['x-gateway'] = 'cabox-vercel-gateway';

  try {
    const fetchOptions = {
      method: req.method,
      headers: forwardHeaders
    };

    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
        fetchOptions.body = JSON.stringify(req.body);
      } else if (req.body) {
        fetchOptions.body = req.body;
      }
    }

    const upstream = await fetch(targetUrl, fetchOptions);
    const contentType = upstream.headers.get('content-type') || 'application/json';
    const bodyText = await upstream.text();

    res.setHeader('Content-Type', contentType);
    res.setHeader('X-Proxied-By', 'cabox-vercel-gateway');
    res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*');
    return res.status(upstream.status).send(bodyText);
  } catch (error) {
    console.error('[Gateway Proxy Error]', error.message);
    return res.status(502).json({
      success: false,
      message: 'Gateway gagal menghubungi layanan backend VPS'
    });
  }
};
