/**
 * ChurchMap Data Scraper
 *
 * Scrapes church/temple data from hramove.bg (no API needed - direct HTML scraping).
 * Downloads images locally for upload to our server.
 *
 * Usage:
 *   node scraper.js                    # Scrape all (IDs from .env)
 *   node scraper.js --dry-run          # Test without saving
 *   node scraper.js --start 1 --end 100  # Scrape specific range
 *   node scraper.js --id 100           # Scrape single ID
 *   node scraper.js --no-images        # Skip image downloads
 */

import axios from 'axios';
import * as cheerio from 'cheerio';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { createWriteStream } from 'fs';
import { pipeline } from 'stream/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

// Configuration
const CONFIG = {
  baseUrl: 'https://www.hramove.bg/hramove/temple_',
  requestDelay: parseInt(process.env.REQUEST_DELAY) || 1000,
  startId: parseInt(process.env.START_ID) || 1,
  endId: parseInt(process.env.END_ID) || 4100,
  defaultDenomination: process.env.DEFAULT_DENOMINATION || 'Bulgarian Orthodox',
  outputDir: path.join(__dirname, 'data'),
  imagesDir: path.join(__dirname, 'data', 'images'),
};

// Parse command line arguments
const args = process.argv.slice(2);
const getArg = (name) => {
  const index = args.indexOf(`--${name}`);
  return index !== -1 ? args[index + 1] : null;
};

const isDryRun = args.includes('--dry-run');
const singleId = getArg('id');
const startId = parseInt(getArg('start')) || CONFIG.startId;
const endId = parseInt(getArg('end')) || CONFIG.endId;
const verbose = args.includes('--verbose') || args.includes('-v');
const skipImages = args.includes('--no-images');

/**
 * Map denomination from Bulgarian to our system values
 */
const mapDenomination = (bgDenomination) => {
  const normalized = (bgDenomination || '').toLowerCase().trim();

  if (normalized.includes('православие') || normalized.includes('православен')) {
    return 'Bulgarian Orthodox';
  }
  if (normalized.includes('католи') || normalized.includes('римокатоли')) {
    return 'Roman Catholic';
  }
  if (normalized.includes('протестант') || normalized.includes('евангел')) {
    return 'Protestant';
  }

  // Return null for non-Christian religions so they are skipped
  return null;
};

/**
 * Extract coordinates from page
 */
const extractCoordinates = ($, html) => {
  // Pattern 1: Look for Google Maps link with coordinates
  const kartaLink = $('a[href*="maps.google"]').attr('href') || '';
  const kartaMatch = kartaLink.match(/[?&]q=(\d{2}\.\d+)[,+](\d{2}\.\d+)/);
  if (kartaMatch) {
    return {
      lat: parseFloat(kartaMatch[1]),
      lng: parseFloat(kartaMatch[2])
    };
  }

  // Pattern 2: Look for coordinate text pattern
  const coordPattern = /(\d{2}\.\d{5,8})\s*[,]\s*(\d{2}\.\d{5,8})/g;
  let match;
  while ((match = coordPattern.exec(html)) !== null) {
    const lat = parseFloat(match[1]);
    const lng = parseFloat(match[2]);
    if (lat >= 41.2 && lat <= 44.3 && lng >= 22.3 && lng <= 28.7) {
      return { lat, lng };
    }
  }

  return null;
};

/**
 * Extract field value from the page
 * HTML format: <div><b>Label:</b> Value</div>
 */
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

/**
 * Extract all gallery images from the page
 */
const extractGalleryImages = ($) => {
  const images = [];

  // Look for gallery links (fancybox)
  $('a.group[href*="GALLERY"]').each((i, el) => {
    const href = $(el).attr('href');
    if (href && (href.includes('.jpg') || href.includes('.jpeg') || href.includes('.png'))) {
      // Get the full-size image URL (800x600 version)
      let fullUrl = href;
      if (!fullUrl.startsWith('http')) {
        fullUrl = 'https://www.hramove.bg' + (fullUrl.startsWith('/') ? '' : '/') + fullUrl;
      }
      images.push(fullUrl);
    }
  });

  // Also check for direct gallery img tags
  $('img[src*="GALLERY"]').each((i, el) => {
    let src = $(el).attr('src');
    if (src && !images.some(img => img.includes(path.basename(src)))) {
      // Convert thumbnail to full size
      src = src.replace('/200/150/', '/800/600/');
      if (!src.startsWith('http')) {
        src = 'https://www.hramove.bg' + (src.startsWith('/') ? '' : '/') + src;
      }
      images.push(src);
    }
  });

  return [...new Set(images)]; // Remove duplicates
};

/**
 * Download an image and save it locally
 */
const downloadImage = async (url, filename) => {
  try {
    const response = await axios({
      method: 'GET',
      url: url,
      responseType: 'stream',
      timeout: 30000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      }
    });

    const filePath = path.join(CONFIG.imagesDir, filename);
    await pipeline(response.data, createWriteStream(filePath));

    return filename;
  } catch (error) {
    if (verbose) {
      console.error(`    Failed to download image: ${error.message}`);
    }
    return null;
  }
};

/**
 * Scrape a single temple page
 */
const scrapeTemple = async (id) => {
  const url = `${CONFIG.baseUrl}${id}.html`;

  try {
    const response = await axios.get(url, {
      timeout: 15000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'bg-BG,bg;q=0.9,en;q=0.8',
      }
    });

    const html = response.data;
    const $ = cheerio.load(html);

    // Check for "not found" page
    const bodyText = $('body').text();
    if (bodyText.includes('не могат да бъдат открити')) {
      return null;
    }

    // Extract temple name from <h2> tag
    let name = null;
    $('h2').each((i, el) => {
      const text = $(el).text().trim();
      if (!text.includes('регистър') && !text.includes('Регистър') && text.length > 2) {
        name = text;
        return false;
      }
    });

    if (!name || name.length < 2) {
      if (verbose) console.log(`  [${id}] No temple name found`);
      return null;
    }

    // Extract structured data
    const religion = extractField($, 'Религия');
    const type = extractField($, 'Вид');
    const status = extractField($, 'Статус');
    const diocese = extractField($, 'Епархия');
    const adminRegion = extractField($, 'Адм. област');
    const settlement = extractField($, 'Град/Село');

    // Extract the REAL address from contacts section (Адрес: field)
    const contactAddress = extractField($, 'Адрес');

    // Build full address - prioritize contact address, fallback to settlement
    let address = '';
    if (contactAddress && contactAddress.length > 3) {
      address = contactAddress;
      // Append city/settlement if not already included
      if (settlement && !contactAddress.toLowerCase().includes(settlement.toLowerCase().replace('гр.', '').replace('с.', '').trim())) {
        address = `${contactAddress}, ${settlement}`;
      }
    } else if (settlement) {
      address = settlement;
    }

    // Add administrative region if not included
    if (adminRegion && address && !address.toLowerCase().includes(adminRegion.toLowerCase())) {
      address = `${address}, обл. ${adminRegion}`;
    }

    // Ensure minimum address
    if (!address || address.length < 5) {
      address = settlement || adminRegion || 'България';
    }

    // Extract coordinates
    const coordinates = extractCoordinates($, html);

    // Map denomination
    const denomination = mapDenomination(religion);

    // Skip non-Christian religions (null denomination)
    if (!denomination) {
      if (verbose) console.log(`  [${id}] Skipping non-Christian religion: ${religion}`);
      return null;
    }

    // Build description
    const descParts = [];
    if (type) descParts.push(type);
    if (status) descParts.push(status);
    if (diocese) descParts.push(`Епархия: ${diocese}`);
    const description = descParts.join('. ');

    // Extract gallery images
    const galleryUrls = extractGalleryImages($);

    // Download images if not in dry-run and not skipping images
    let localImages = [];
    if (!isDryRun && !skipImages && galleryUrls.length > 0) {
      await fs.mkdir(CONFIG.imagesDir, { recursive: true });

      for (let i = 0; i < galleryUrls.length; i++) {
        const imgUrl = galleryUrls[i];
        const ext = path.extname(imgUrl).split('?')[0] || '.jpg';
        const filename = `church_${id}_${i + 1}${ext}`;

        const savedFilename = await downloadImage(imgUrl, filename);
        if (savedFilename) {
          localImages.push(savedFilename);
        }
      }
    } else if (galleryUrls.length > 0) {
      // In dry-run, just note the URLs
      localImages = galleryUrls;
    }

    // Build church object matching Church model
    const church = {
      name: {
        bg: name,
        en: ''
      },
      location: coordinates,
      address: {
        bg: address,
        en: ''
      },
      description: {
        bg: description,
        en: ''
      },
      denomination,
    };

    // Add images array (local filenames or URLs in dry-run)
    if (localImages.length > 0) {
      church.images = localImages;
    }

    if (verbose) {
      const imgInfo = localImages.length > 0 ? ` [${localImages.length} img]` : '';
      console.log(`  [${id}] ${name} - ${coordinates ? `(${coordinates.lat}, ${coordinates.lng})` : 'NO COORDS'}${imgInfo}`);
    }

    return church;

  } catch (error) {
    if (error.response?.status === 404) {
      return null;
    }
    if (verbose) {
      console.error(`  [${id}] Error: ${error.message}`);
    }
    return null;
  }
};

/**
 * Delay helper
 */
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Format bytes to human readable size
 */
const formatBytes = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Get directory size recursively
 */
const getDirSize = async (dirPath) => {
  let totalSize = 0;
  try {
    const files = await fs.readdir(dirPath);
    for (const file of files) {
      const filePath = path.join(dirPath, file);
      const stats = await fs.stat(filePath);
      if (stats.isFile()) {
        totalSize += stats.size;
      }
    }
  } catch (e) {
    // Directory doesn't exist
  }
  return totalSize;
};

/**
 * Save results to files
 */
const saveResults = async (results, startId, endId) => {
  await fs.mkdir(CONFIG.outputDir, { recursive: true });

  // Save churches with coordinates (ready for upload)
  const withCoords = results.success.filter(c => c.location);
  let readyFileSize = 0;
  if (withCoords.length > 0) {
    const readyFile = path.join(CONFIG.outputDir, `churches_ready_${startId}-${endId}.json`);
    const content = JSON.stringify(withCoords, null, 2);
    await fs.writeFile(readyFile, content);
    readyFileSize = Buffer.byteLength(content, 'utf8');
    console.log(`\nSaved ${withCoords.length} churches WITH coordinates to: ${readyFile}`);
    console.log(`  File size: ${formatBytes(readyFileSize)}`);
  }

  // Save churches without coordinates
  let noCoordsFileSize = 0;
  const noCoords = results.success.filter(c => !c.location);
  if (noCoords.length > 0) {
    const noCoordsFile = path.join(CONFIG.outputDir, `churches_no_coords_${startId}-${endId}.json`);
    const content = JSON.stringify(noCoords, null, 2);
    await fs.writeFile(noCoordsFile, content);
    noCoordsFileSize = Buffer.byteLength(content, 'utf8');
    console.log(`Saved ${noCoords.length} churches WITHOUT coordinates to: ${noCoordsFile}`);
    console.log(`  File size: ${formatBytes(noCoordsFileSize)}`);
  }

  // Count and size images
  const totalImages = results.success.reduce((sum, c) => sum + (c.images?.length || 0), 0);
  if (totalImages > 0) {
    const imagesSize = await getDirSize(CONFIG.imagesDir);
    console.log(`Downloaded ${totalImages} images to: ${CONFIG.imagesDir}`);
    console.log(`  Images size: ${formatBytes(imagesSize)}`);
  }

  // Total data size
  const imagesSize = await getDirSize(CONFIG.imagesDir);
  const totalSize = readyFileSize + noCoordsFileSize + imagesSize;
  console.log(`\n📊 TOTAL DATA SIZE: ${formatBytes(totalSize)}`);
  console.log(`   - JSON data: ${formatBytes(readyFileSize + noCoordsFileSize)}`);
  console.log(`   - Images: ${formatBytes(imagesSize)}`);
};

/**
 * Main scraping function
 */
const main = async () => {
  console.log('╔════════════════════════════════════════╗');
  console.log('║     ChurchMap Data Scraper v2.0        ║');
  console.log('║     Source: hramove.bg (HTML)          ║');
  console.log('╚════════════════════════════════════════╝');
  console.log();
  console.log(`Mode: ${isDryRun ? 'DRY RUN (no files saved)' : 'LIVE'}`);
  console.log(`Images: ${skipImages ? 'SKIP' : 'DOWNLOAD'}`);
  console.log(`Verbose: ${verbose}`);

  // Determine IDs to scrape
  let idsToScrape = [];

  if (singleId) {
    idsToScrape = [parseInt(singleId)];
    console.log(`Target: Single ID ${singleId}`);
  } else {
    for (let i = startId; i <= endId; i++) {
      idsToScrape.push(i);
    }
    console.log(`Target: IDs ${startId} to ${endId} (${idsToScrape.length} total)`);
  }

  console.log(`Delay: ${CONFIG.requestDelay}ms between requests`);
  console.log('─'.repeat(44));

  const results = {
    success: [],
    failed: [],
    notFound: []
  };

  let processed = 0;
  const startTime = Date.now();

  for (const id of idsToScrape) {
    processed++;

    if (processed % 50 === 0 || processed === 1) {
      const elapsed = (Date.now() - startTime) / 1000;
      const rate = elapsed > 0 ? processed / elapsed : 0;
      const remaining = rate > 0 ? Math.round((idsToScrape.length - processed) / rate) : 0;
      console.log(`Progress: ${processed}/${idsToScrape.length} | Found: ${results.success.length} | ETA: ${remaining}s`);
    }

    try {
      const church = await scrapeTemple(id);

      if (!church) {
        results.notFound.push(id);
      } else {
        results.success.push(church);
      }

    } catch (error) {
      results.failed.push({ id, error: error.message });
    }

    if (processed < idsToScrape.length) {
      await delay(CONFIG.requestDelay);
    }
  }

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  const totalImages = results.success.reduce((sum, c) => sum + (c.images?.length || 0), 0);

  console.log('─'.repeat(44));
  console.log('SCRAPING COMPLETE');
  console.log('─'.repeat(44));
  console.log(`Time elapsed: ${elapsed}s`);
  console.log(`Total processed: ${processed}`);
  console.log(`  ✓ Found: ${results.success.length}`);
  console.log(`    - With coordinates: ${results.success.filter(c => c.location).length}`);
  console.log(`    - Without coordinates: ${results.success.filter(c => !c.location).length}`);
  console.log(`    - With images: ${results.success.filter(c => c.images?.length > 0).length}`);
  console.log(`    - Total images: ${totalImages}`);
  console.log(`  ✗ Not found: ${results.notFound.length}`);
  console.log(`  ! Failed: ${results.failed.length}`);

  if (!isDryRun && results.success.length > 0) {
    await saveResults(results, singleId ? parseInt(singleId) : startId, singleId ? parseInt(singleId) : endId);
  } else if (isDryRun && results.success.length > 0) {
    console.log('\n── DRY RUN: Sample data ──');
    console.log(JSON.stringify(results.success.slice(0, 2), null, 2));
  }
};

main().catch(console.error);
