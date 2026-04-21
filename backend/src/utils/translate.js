import fetch from 'node-fetch';

/**
 * Translate text using Google Translate API
 * @param {string} text - Text to translate
 * @param {string} targetLang - Target language code (en or bg)
 * @returns {Promise<string>} Translated text
 */
async function translate(text, targetLang) {
  if (!text || typeof text !== 'string' || text.trim() === '') {
    console.log('Translation skipped: empty or invalid text');
    return '';
  }

  const textToTranslate = text.trim();
  console.log(`Attempting translation: "${textToTranslate}" -> ${targetLang}`);

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(textToTranslate)}`;

    const response = await fetch(url);

    if (!response.ok) {
      console.error('Translation API error:', response.status, response.statusText);
      return textToTranslate;
    }

    const data = await response.json();
    console.log('Translation API response:', JSON.stringify(data).substring(0, 200));

    // Handle multi-segment responses - concatenate all translated segments
    if (data && data[0] && Array.isArray(data[0])) {
      const translatedParts = data[0]
        .filter(segment => segment && segment[0])
        .map(segment => segment[0]);

      if (translatedParts.length > 0) {
        const result = translatedParts.join('');
        console.log(`Translation successful: "${textToTranslate}" -> "${result}"`);
        return result;
      }
    }

    console.warn('Unexpected translation response format, returning original');
    return textToTranslate;
  } catch (error) {
    console.error('Translation error:', error.message || error);
    return textToTranslate;
  }
}

export default translate;
