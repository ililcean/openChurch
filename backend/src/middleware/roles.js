import { ROLES, canManageDenomination } from '../config/constants.js';

// Require Super Admin role
export const requireSuperAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  if (req.user.role !== ROLES.SUPER_ADMIN) {
    return res.status(403).json({ error: 'Super admin access required' });
  }

  next();
};

// Require Denomination Super Admin or higher
export const requireDenominationSuperAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  if (req.user.role !== ROLES.SUPER_ADMIN && req.user.role !== ROLES.DENOMINATION_SUPER_ADMIN) {
    return res.status(403).json({ error: 'Denomination super admin access required' });
  }

  next();
};

// Require Admin or higher (ADMIN, DENOMINATION_SUPER_ADMIN, or SUPER_ADMIN)
export const requireAdminRole = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const allowedRoles = [ROLES.ADMIN, ROLES.DENOMINATION_SUPER_ADMIN, ROLES.SUPER_ADMIN];
  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Admin access required' });
  }

  next();
};

// Check if user can manage specific denomination
export const canManageDenominationMiddleware = (getDenominationFn) => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    try {
      // Get the target denomination (from request body, params, or query)
      const targetDenomination = await getDenominationFn(req);

      if (!targetDenomination) {
        return res.status(400).json({ error: 'Denomination not specified' });
      }

      // Super admin can manage everything
      if (req.user.role === ROLES.SUPER_ADMIN) {
        return next();
      }

      // Others can only manage their own denomination
      if (req.user.denomination !== targetDenomination) {
        return res.status(403).json({ 
          error: 'You can only manage your own denomination' 
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};