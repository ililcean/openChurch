import { getReligionFromDenomination } from '../config/constants.js';

/**
 * Middleware to apply denomination-based filtering
 * Attaches filtering info to request based on user role and denomination
 */
export const applyDenominationFilter = (req, res, next) => {
  // Initialize filtering flags
  req.filterByDenomination = false;
  req.userReligion = null;

  // Guest users (not authenticated) - no filtering
  if (!req.user) {
    return next();
  }

  // Admin users - no filtering (see all places)
  if (req.user.role === 'admin') {
    return next();
  }

  // Regular users - filter by religion category
  // Users see all places of their religion (e.g., Orthodox user sees all Orthodox churches)
  if (req.user.denomination) {
    req.filterByDenomination = true;
    req.userReligion = getReligionFromDenomination(req.user.denomination);
  }

  next();
};
