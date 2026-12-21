export function createCorsMiddleware(allowedOrigin) {
  return (req, res, next) => {
    const origin = req.get('Origin');
    if (origin === allowedOrigin) {
      res.set('Access-Control-Allow-Origin', allowedOrigin);
      res.set('Access-Control-Allow-Credentials', 'true');
      res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.set('Access-Control-Allow-Headers', 'Content-Type');
      res.vary('Origin');
      if (req.method === 'OPTIONS') return res.sendStatus(204);
    } else if (req.method === 'OPTIONS') {
      return res.status(403).json({ success: false, message: 'Origin tidak diizinkan.', errors: [] });
    }
    return next();
  };
}

export function requireTrustedOrigin(allowedOrigin) {
  return (req, res, next) => {
    if (req.get('Origin') !== allowedOrigin) {
      return res.status(403).json({ success: false, message: 'Origin tidak diizinkan.', errors: [] });
    }
    return next();
  };
}

export function applySecurityHeaders(_req, res, next) {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Referrer-Policy', 'no-referrer');
  res.set('X-Frame-Options', 'DENY');
  return next();
}
