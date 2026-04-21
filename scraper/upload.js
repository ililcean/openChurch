/**
 * ChurchMap Data Uploader
 *
 * Uploads scraped church data to the ChurchMap API.
 * Handles both church data and image uploads.
 *
 * Usage:
 *   node upload.js                           # Upload all from data/churches_ready_*.json
 *   node upload.js --file data/churches.json # Upload specific file
 *   node upload.js --dry-run                 # Test without uploading
 *   node upload.js --no-images               # Skip image uploads
 */

import axios from 'axios';
import fs from 'fs/promises';
import { createReadStream, existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import FormData from 'form-data';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

// Configuration
const CONFIG = {
  apiUrl: process.env.API_URL || 'http://localhost:5000/api',
  apiToken: process.env.API_TOKEN,
  adminEmail: process.env.ADMIN_EMAIL,
  adminPassword: process.env.ADMIN_PASSWORD,
  requestDelay: 100, // Delay between uploads (reduced from 500)
  dataDir: path.join(__dirname, 'data'),
  imagesDir: path.join(__dirname, 'data', 'images'),
};

// Parse command line arguments
const args = process.argv.slice(2);
const getArg = (name) => {
  const index = args.indexOf(`--${name}`);
  return index !== -1 ? args[index + 1] : null;
};

const isDryRun = args.includes('--dry-run');
const specificFile = getArg('file');
const skipImages = args.includes('--no-images');

/**
 * Login to get authentication token
 */
const login = async () => {
  if (CONFIG.apiToken) {
    return CONFIG.apiToken;
  }

  if (!CONFIG.adminEmail || !CONFIG.adminPassword) {
    throw new Error('No API_TOKEN or ADMIN_EMAIL/ADMIN_PASSWORD provided in .env');
  }

  console.log('Logging in...');
  const response = await axios.post(`${CONFIG.apiUrl}/auth/login`, {
    email: CONFIG.adminEmail,
    password: CONFIG.adminPassword
  });

  return response.data.token;
};

/**
 * Check if church already exists (by coordinates only)
 */
const checkDuplicate = async (church, token) => {
  try {
    const response = await axios.get(`${CONFIG.apiUrl}/churches`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const existing = response.data.churches || [];

    // Check for duplicate by location proximity only (not name)
    const duplicate = existing.find(c => {
      if (church.location && c.location) {
        const latDiff = Math.abs(c.location.lat - church.location.lat);
        const lngDiff = Math.abs(c.location.lng - church.location.lng);
        return latDiff < 0.0001 && lngDiff < 0.0001; // ~10m tolerance
      }
      return false;
    });

    return duplicate;
  } catch (error) {
    console.error('Error checking duplicates:', error.message);
    return null;
  }
};

/**
 * Upload images for a church
 */
const uploadImages = async (churchId, imageFilenames, token) => {
  const uploadedImages = [];

  // Filter to only existing local image files
  const localImages = imageFilenames.filter(img => {
    // Skip URLs (external images)
    if (img.startsWith('http://') || img.startsWith('https://')) {
      return false;
    }
    const imagePath = path.join(CONFIG.imagesDir, img);
    return existsSync(imagePath);
  });

  if (localImages.length === 0) {
    return uploadedImages;
  }

  // Upload images in batches of 5
  const batchSize = 5;
  for (let i = 0; i < localImages.length; i += batchSize) {
    const batch = localImages.slice(i, i + batchSize);
    const formData = new FormData();

    for (const imgFilename of batch) {
      const imagePath = path.join(CONFIG.imagesDir, imgFilename);
      formData.append('images', createReadStream(imagePath), imgFilename);
    }

    try {
      const response = await axios.post(
        `${CONFIG.apiUrl}/churches/${churchId}/images`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            ...formData.getHeaders()
          },
          maxContentLength: Infinity,
          maxBodyLength: Infinity
        }
      );
      uploadedImages.push(...response.data.images);
    } catch (error) {
      console.error(`    Failed to upload images: ${error.response?.data?.error || error.message}`);
    }
  }

  return uploadedImages;
};

/**
 * Upload a single church
 */
const uploadChurch = async (church, token) => {
  // Create a copy without the local images array (we'll upload them separately)
  const churchData = { ...church };
  delete churchData.images;

  const response = await axios.post(`${CONFIG.apiUrl}/churches`, churchData, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });

  return response.data;
};

/**
 * Delay helper
 */
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Main upload function
 */
const main = async () => {
  console.log('╔════════════════════════════════════════╗');
  console.log('║     ChurchMap Data Uploader v2.0       ║');
  console.log('╚════════════════════════════════════════╝');
  console.log();
  console.log(`API URL: ${CONFIG.apiUrl}`);
  console.log(`Dry run: ${isDryRun}`);
  console.log(`Images: ${skipImages ? 'SKIP' : 'UPLOAD'}`);
  console.log('─'.repeat(44));

  // Get authentication token
  let token;
  if (!isDryRun) {
    token = await login();
    console.log('Authentication successful');
  }

  // Find data files to upload
  let filesToUpload = [];

  if (specificFile) {
    filesToUpload = [path.resolve(specificFile)];
  } else {
    const files = await fs.readdir(CONFIG.dataDir);
    filesToUpload = files
      .filter(f => f.startsWith('churches_ready_') && f.endsWith('.json'))
      .map(f => path.join(CONFIG.dataDir, f));
  }

  if (filesToUpload.length === 0) {
    console.log('No data files found to upload.');
    console.log('Run the scraper first: node scraper.js');
    return;
  }

  console.log(`Found ${filesToUpload.length} file(s) to upload`);

  const results = {
    uploaded: 0,
    skipped: 0,
    duplicates: 0,
    imagesUploaded: 0,
    failed: []
  };

  for (const filePath of filesToUpload) {
    console.log(`\nProcessing: ${path.basename(filePath)}`);

    const fileContent = await fs.readFile(filePath, 'utf-8');
    const churches = JSON.parse(fileContent);

    console.log(`  Contains ${churches.length} churches`);

    for (let i = 0; i < churches.length; i++) {
      const church = churches[i];

      // Skip churches without required data
      if (!church.name?.bg || !church.location) {
        results.skipped++;
        continue;
      }

      const hasImages = church.images && church.images.length > 0;
      const imgInfo = hasImages ? ` [${church.images.length} img]` : '';

      if (isDryRun) {
        console.log(`  [DRY RUN] Would upload: ${church.name.bg}${imgInfo}`);
        results.uploaded++;
        if (hasImages) results.imagesUploaded += church.images.length;
        continue;
      }

      try {
        // Check for duplicates
        const duplicate = await checkDuplicate(church, token);
        if (duplicate) {
          console.log(`  [SKIP] Duplicate: ${church.name.bg}`);
          results.duplicates++;
          continue;
        }

        // Upload church
        const createdChurch = await uploadChurch(church, token);
        console.log(`  [OK] Uploaded: ${church.name.bg}${imgInfo}`);
        results.uploaded++;

        // Upload images if available and not skipped
        if (!skipImages && hasImages && createdChurch._id) {
          const uploadedImages = await uploadImages(createdChurch._id, church.images, token);
          if (uploadedImages.length > 0) {
            console.log(`    → ${uploadedImages.length} image(s) uploaded`);
            results.imagesUploaded += uploadedImages.length;
          }
        }

        // Rate limiting
        await delay(CONFIG.requestDelay);

      } catch (error) {
        const errorMsg = error.response?.data?.message || error.response?.data?.error || error.message;
        console.error(`  [FAIL] ${church.name.bg}: ${errorMsg}`);
        results.failed.push({
          name: church.name.bg,
          error: errorMsg
        });
      }
    }
  }

  console.log('\n' + '─'.repeat(44));
  console.log('UPLOAD COMPLETE');
  console.log('─'.repeat(44));
  console.log(`  ✓ Churches uploaded: ${results.uploaded}`);
  console.log(`  ✓ Images uploaded: ${results.imagesUploaded}`);
  console.log(`  ○ Skipped (missing data): ${results.skipped}`);
  console.log(`  ○ Duplicates: ${results.duplicates}`);
  console.log(`  ✗ Failed: ${results.failed.length}`);

  if (results.failed.length > 0) {
    const failedFile = path.join(CONFIG.dataDir, `upload_failed_${Date.now()}.json`);
    await fs.writeFile(failedFile, JSON.stringify(results.failed, null, 2));
    console.log(`\nFailed uploads saved to: ${failedFile}`);
  }
};

main().catch(console.error);
