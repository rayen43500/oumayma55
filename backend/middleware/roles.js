export const ROLES = {
  ADMIN: 'admin',
  AGENT: 'agent',
  CLIENT: 'client',
};

export const authorize = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Non authentifié' });
  }
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Accès refusé pour ce rôle' });
  }
  next();
};

export const isAdmin = authorize(ROLES.ADMIN);
export const isAgentOrAdmin = authorize(ROLES.ADMIN, ROLES.AGENT);
export const isAnyRole = authorize(ROLES.ADMIN, ROLES.AGENT, ROLES.CLIENT);
