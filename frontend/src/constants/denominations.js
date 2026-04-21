// Denomination values (stored in backend)
export const DENOMINATIONS = {
  // Christian
  BULGARIAN_ORTHODOX: 'Bulgarian Orthodox',
  ROMAN_CATHOLIC: 'Roman Catholic',
  PROTESTANT: 'Protestant',

  // Other
  OTHER: 'Other'
};

// Denomination translations
export const DENOMINATION_LABELS = {
  'Bulgarian Orthodox': {
    en: 'Bulgarian Orthodox',
    bg: 'Българска Православна'
  },
  'Roman Catholic': {
    en: 'Roman Catholic',
    bg: 'Римокатолическа'
  },
  'Protestant': {
    en: 'Protestant',
    bg: 'Протестантска'
  },
  'Other': {
    en: 'Other',
    bg: 'Друга'
  }
};

// Helper to get translated denomination label
export const getDenominationLabel = (denomination, language = 'en') => {
  return DENOMINATION_LABELS[denomination]?.[language] || denomination;
};

// Map denominations to icon names
export const DENOMINATION_ICONS = {
  'Bulgarian Orthodox': 'orthodox-cross',
  'Roman Catholic': 'catholic-cross',
  'Protestant': 'protestant-cross',
  'Other': 'protestant-cross'
};

// Helper to get icon name for denomination
export const getDenominationIcon = (denomination) => {
  return DENOMINATION_ICONS[denomination] || 'protestant-cross';
};

export const RELIGION_CATEGORIES = {
  CHRISTIAN: 'Christian',
  OTHER: 'Other'
};

// Grouped for display in registration
export const DENOMINATION_GROUPS = [
  {
    label: 'Christianity',
    labelKey: 'denominations.christianity',
    denominations: [
      DENOMINATIONS.BULGARIAN_ORTHODOX,
      DENOMINATIONS.ROMAN_CATHOLIC,
      DENOMINATIONS.PROTESTANT
    ]
  }
];

// Map denomination to religion category
export const getDenominationReligion = (denomination) => {
  if ([DENOMINATIONS.BULGARIAN_ORTHODOX,
       DENOMINATIONS.ROMAN_CATHOLIC,
       DENOMINATIONS.PROTESTANT].includes(denomination)) {
    return RELIGION_CATEGORIES.CHRISTIAN;
  }
  return RELIGION_CATEGORIES.OTHER;
};

// Get denominations for a specific place type
export const getDenominationsForPlaceType = (placeType) => {
  switch (placeType) {
    case 'church':
      return DENOMINATION_GROUPS[0].denominations; // Christian
    default:
      return [];
  }
};

// Get denominations for user's religion
export const getDenominationsForUser = (userDenomination) => {
  const religion = getDenominationReligion(userDenomination);

  if (religion === RELIGION_CATEGORIES.CHRISTIAN) {
    return DENOMINATION_GROUPS[0].denominations;
  }

  return [];
};

// Denomination color schemes for UI
export const DENOMINATION_COLORS = {
  'Bulgarian Orthodox': { bg: 'bg-burgundy-600', text: 'text-white', hover: 'hover:bg-burgundy-700', border: 'border-burgundy-600' },
  'Roman Catholic': { bg: 'bg-yellow-600', text: 'text-white', hover: 'hover:bg-yellow-700', border: 'border-yellow-600' },
  'Protestant': { bg: 'bg-blue-600', text: 'text-white', hover: 'hover:bg-blue-700', border: 'border-blue-600' },
  'Other': { bg: 'bg-gray-600', text: 'text-white', hover: 'hover:bg-gray-700', border: 'border-gray-600' }
};

// Helper to get denomination colors
export const getDenominationColors = (denomination) => {
  return DENOMINATION_COLORS[denomination] || DENOMINATION_COLORS['Other'];
};
