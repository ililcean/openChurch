/**
 * Test script to check what religion field contains for various temple IDs
 */

import axios from 'axios';
import * as cheerio from 'cheerio';

const extractField = ($, label) => {
  let value = null;

  $('div').each((i, el) => {
    const $el = $(el);
    // Only check direct children bold tags, not nested ones
    const $bold = $el.children('b').first();
    if ($bold.length === 0) return; // Skip if no direct bold child

    const boldText = $bold.text().trim();

    // Match exactly "Label:" format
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

    // Check for "not found" page
    const bodyText = $('body').text();
    if (bodyText.includes('не могат да бъдат открити')) {
      return null;
    }

    // Extract temple name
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
    const type = extractField($, 'Вид');
    const diocese = extractField($, 'Епархия');

    console.log(`\n[ID ${id}] ${name}`);
    console.log(`  Религия: "${religion || 'NOT FOUND'}"`);
    console.log(`  Вид: "${type || 'NOT FOUND'}"`);
    console.log(`  Епархия: "${diocese || 'NOT FOUND'}"`);

    return { id, name, religion, type, diocese };

  } catch (error) {
    if (error.response?.status !== 404) {
      console.log(`\n[ID ${id}] ERROR: ${error.message}`);
    }
    return null;
  }
};

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Test various ID ranges to find Catholic/Protestant churches
(async () => {
  console.log('Testing temple IDs for religion field values...\n');

  const testIds = [
    1, 5, 10, 50, 100, 200, 500, 750, 1000, 1500,
    2000, 2500, 3000, 3200, 3400, 3600, 3800, 4000
  ];

  for (const id of testIds) {
    await checkTemple(id);
    await delay(500); // Be polite to the server
  }
})();
