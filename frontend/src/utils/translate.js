// Free translation using MyMemory Translation API (no API key required)
// Limited to 1000 words/day per IP, but sufficient for form translations

export const translateText = async (text, fromLang, toLang) => {
  if (!text || text.trim() === '') {
    return '';
  }

  try {
    // MyMemory API is free and doesn't require authentication
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${fromLang}|${toLang}`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.responseStatus === 200 && data.responseData) {
      return data.responseData.translatedText;
    }
    
    return text; // Return original if translation fails
  } catch (error) {
    console.error('Translation error:', error);
    return text; // Return original if translation fails
  }
};

// Translate Bulgarian to English
export const translateBgToEn = (text) => {
  return translateText(text, 'bg', 'en');
};

// Translate English to Bulgarian
export const translateEnToBg = (text) => {
  return translateText(text, 'en', 'bg');
};

// Debounce function for translation (avoid too many API calls)
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};