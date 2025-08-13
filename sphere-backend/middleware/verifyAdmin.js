const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'YOUR_SECRET_KEY';

function verifyAdmin(req, res, next) {
  try {
    // Get the authorization header value.
    // Expected format: "Bearer <token>"
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({ error: 'No token provided.' });
    }
    
    const tokenParts = authHeader.split(' ');
    if (tokenParts.length !== 2 || tokenParts[0] !== 'Bearer') {
      return res.status(401).json({ error: 'Invalid token format.' });
    }
    
    const token = tokenParts[1];
    
    // Verify the token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Check if the user type is "admin"
    if (decoded.type !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admins only.' });
    }
    
    // Attach user info to the request object (if needed later)
    req.user = decoded;
    
    // Continue to the next middleware or route handler
    next();
  } catch (error) {
    console.error('verifyAdmin error:', error);
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

module.exports = verifyAdmin;

