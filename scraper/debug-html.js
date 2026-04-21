/**
 * Debug script to see actual HTML structure around religion field
 */

import axios from 'axios';
import * as cheerio from 'cheerio';

const checkHtmlStructure = async (id) => {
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

    console.log(`\n=== Temple ID ${id} ===\n`);

    // Find all <b> tags and show their parent div structure
    $('b').each((i, el) => {
      const $b = $(el);
      const boldText = $b.text().trim();

      if (boldText.toLowerCase().includes('религия')) {
        console.log('Found "Религия" label:');
        console.log('Bold text:', boldText);

        const $parent = $b.parent();
        console.log('Parent tag:', $parent.prop('tagName'));
        console.log('Parent HTML:', $parent.html());
        console.log('Parent text:', $parent.text().trim());
        console.log('---');
      }
    });

    // Also check for table structure (common in registries)
    $('table td').each((i, el) => {
      const $td = $(el);
      const text = $td.text().trim();

      if (text.toLowerCase().includes('религия')) {
        console.log('Found "Религия" in table:');
        console.log('Cell text:', text);
        const $nextTd = $td.next('td');
        if ($nextTd.length) {
          console.log('Next cell text:', $nextTd.text().trim());
        }
        console.log('---');
      }
    });

  } catch (error) {
    console.log(`Error fetching ID ${id}: ${error.message}`);
  }
};

// Test a few IDs
(async () => {
  await checkHtmlStructure(100);
  await checkHtmlStructure(500);
})();
