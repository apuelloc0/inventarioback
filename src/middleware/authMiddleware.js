const jwt = require('jsonwebtoken');

// Verificar si el usuario está logueado
const protect = (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreto_super_seguro_escolar');
      req.user = decoded;
      next();
    } catch (error) {
      res.status(401).json({ message: 'Token no válido' });
    }
  } else {
    res.status(401).json({ message: 'No autorizado, falta token' });
  }
};

// Verificar si tiene el rol adecuado
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.rol)) {
      return res.status(403).json({ message: `Acceso denegado para el rol: ${req.user.rol}` });
    }
    next();
  };
};

module.exports = { protect, authorize };