/**
 * Search for non-Orthodox churches in the database
 */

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
        value = textContent.split('\n')[0].trim();
        value = value.replace(/\s{2,}/g, ' ').trim();
      }
      return false;
    }
  });

  return value || null;
};

const checkTemple = async (id) => {
  const url = `https://www.hramove.bg/hramove/temple_${id}.html`;

  try {
    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      }
    });

    const html = response.data;
    const $ = cheerio.load(html);

    const bodyText = $('body').text();
    if (bodyText.includes('не могат да бъдат открити')) {
      return null;
    }

    let name = null;
    $('h2').each((i, el) => {
      const text = $(el).text().trim();
      if (!text.includes('регистър') && !text.includes('Регистър') && text.length > 2) {
        name = text;
        return false;
      }
    });

    if (!name) return null;

    const religion = extractField($, 'Религия');

    // Only report non-Orthodox churches
    if (religion && !religion.toLowerCase().includes('православие')) {
      console.log(`\n✓ FOUND NON-ORTHODOX CHURCH!`);
      console.log(`[ID ${id}] ${name}`);
      console.log(`  Религия: "${religion}"`);
      return { id, name, religion };
    }

    return null;

  } catch (error) {
    return null;
  }
};

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Search through ALL IDs systematically
(async () => {
  console.log('Searching for Catholic and Protestant churches...\n');
  console.log('This will take a while. Checking IDs 1-4100...\n');

  const found = [];
  let checked = 0;

  for (let id = 1; id <= 4100; id++) {
    checked++;

    if (checked % 100 === 0) {
      console.log(`Progress: ${checked}/4100 | Non-Orthodox found: ${found.length}`);
    }

    const result = await checkTemple(id);
    if (result) {
      found.push(result);
    }

    await delay(300); // Be polite
  }

  console.log(`\n\n=== SUMMARY ===`);
  console.log(`Total checked: ${checked}`);
  console.log(`Non-Orthodox churches found: ${found.length}\n`);

  if (found.length > 0) {
    console.log('All non-Orthodox churches:');
    found.forEach(c => {
      console.log(`  [${c.id}] ${c.name} - ${c.religion}`);
    });
  }
})();
