// User Roles
export const ROLES = {
  USER: 'user',                           // Regular user - view only their denomination
  ADMIN: 'admin',                         // Can CRUD their denomination's places/events
  DENOMINATION_SUPER_ADMIN: 'denominationSuperAdmin', // Can CRUD their denomination + create admins for it
  SUPER_ADMIN: 'superAdmin'               // Can CRUD everything + create all admin types
};

// Religion Denominations
export const DENOMINATIONS = {
  // Christian Denominations
  BULGARIAN_ORTHODOX: 'Bulgarian Orthodox',
  ROMAN_CATHOLIC: 'Roman Catholic',
  PROTESTANT: 'Protestant',

  // Other
  OTHER: 'Other'
};

// Get all denominations as array
export const DENOMINATION_LIST = Object.values(DENOMINATIONS);

// Religion categories (for grouping)
export const RELIGION_CATEGORIES = {
  CHRISTIAN: 'Christian',
  OTHER: 'Other'
};

// Map denominations to categories
export const DENOMINATION_TO_CATEGORY = {
  [DENOMINATIONS.BULGARIAN_ORTHODOX]: RELIGION_CATEGORIES.CHRISTIAN,
  [DENOMINATIONS.ROMAN_CATHOLIC]: RELIGION_CATEGORIES.CHRISTIAN,
  [DENOMINATIONS.PROTESTANT]: RELIGION_CATEGORIES.CHRISTIAN,
  [DENOMINATIONS.OTHER]: RELIGION_CATEGORIES.OTHER
};

// Role hierarchy (for permission checking)
export const ROLE_HIERARCHY = {
  [ROLES.USER]: 0,
  [ROLES.ADMIN]: 1,
  [ROLES.DENOMINATION_SUPER_ADMIN]: 2,
  [ROLES.SUPER_ADMIN]: 3
};

// Check if user has permission
export const hasPermission = (userRole, requiredRole) => {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
};

// Check if user can manage denomination
export const canManageDenomination = (user, targetDenomination) => {
  if (user.role === ROLES.SUPER_ADMIN) return true;
  if (user.role === ROLES.DENOMINATION_SUPER_ADMIN || user.role === ROLES.ADMIN) {
    return user.denomination === targetDenomination;
  }
  return false;
};

// Get religion category from denomination
export const getReligionFromDenomination = (denomination) => {
  return DENOMINATION_TO_CATEGORY[denomination] || RELIGION_CATEGORIES.OTHER;
};

// Get all denominations for a specific religion category
export const getDenominationsByReligion = (religion) => {
  return Object.entries(DENOMINATION_TO_CATEGORY)
    .filter(([_, category]) => category === religion)
    .map(([denomination, _]) => denomination);
};