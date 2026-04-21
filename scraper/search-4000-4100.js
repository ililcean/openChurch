import axios from 'axios';
import * as cheerio from 'cheerio';

const extractField = ($, label) => {
  let value = null;
  $('div').each((i, el) => {
    const $el = $(el);
    const $bold = $el.children('b').first();
    if ($bold.length === 0) return;
    const boldText = $bold.text().trim();
    if (boldText.toLowerCase() === (label.toLowerCase() + ':')) {
      const clone = $el.clone();
      clone.find('b').remove();
      const textContent = clone.text().trim();
      if (textContent) {
        value = textContent.split('\n')[0].trim().replace(/\s{2,}/g, ' ').trim();
      }
      return false;
    }
  });
  return value || null;
};

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

(async () => {
  console.log('Searching IDs 4000-4100 for non-Orthodox churches...\n');

  for (let id = 4000; id <= 4100; id++) {
    try {
      const response = await axios.get(`https://www.hramove.bg/hramove/temple_${id}.html`, {
        timeout: 10000,
        headers: {'User-Agent': 'Mozilla/5.0'}
      });
      const $ = cheerio.load(response.data);
      const bodyText = $('body').text();
      if (bodyText.includes('не могат да бъдат открити')) continue;

      let name = null;
      $('h2').each((i, el) => {
        const text = $(el).text().trim();
        if (!text.includes('регистър') && text.length > 2) {
          name = text;
          return false;
        }
      });

      if (!name) continue;
      const religion = extractField($, 'Религия');
      if (religion && !religion.toLowerCase().includes('православие')) {
        console.log(`[${id}] ${name} - ${religion}`);
      }
    } catch (e) {}
    await delay(400);
  }
  console.log('\nSearch complete!');
})();
