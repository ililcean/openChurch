# ChurchMap Data Scraper

Scrapes Bulgarian church/temple data from [hramove.bg](https://www.hramove.bg) and uploads to the ChurchMap API.

## Overview

This scraper extracts church data directly from the hramove.bg website (no API needed). The site contains ~4,000+ temples including Orthodox churches, monasteries, Catholic churches, and more.

### Data Extracted (matching our Church model)

- **name** (bg) - Temple name in Bulgarian
- **address** (bg) - Settlement and administrative region
- **location** (lat, lng) - GPS coordinates (when available)
- **denomination** - Mapped to: Bulgarian Orthodox, Roman Catholic, Protestant, Other
- **description** (bg) - Temple type (църква, манастир, параклис, etc.)
- **imageUrl** - Image URL when available

## Setup

```bash
cd scraper
npm install
cp .env.example .env
# Edit .env with your settings
```

## Usage

### 1. Scrape Data

```bash
# Test with a single ID
node scraper.js --id 100 --verbose

# Dry run (no files saved)
node scraper.js --start 1 --end 50 --dry-run

# Scrape a range
node scraper.js --start 1 --end 500

# Scrape all (~4100 temples, takes ~1-2 hours)
node scraper.js
```

### 2. Upload to ChurchMap API

First, configure authentication in `.env`:
```env
API_URL=http://localhost:5000/api
ADMIN_EMAIL=your-admin@email.com
ADMIN_PASSWORD=your-password
```

Then upload:
```bash
# Upload all ready files (with coordinates)
node upload.js

# Dry run
node upload.js --dry-run

# Upload specific file
node upload.js --file data/churches_ready_1-500.json
```

## Output Files

Scraped data is saved to the `data/` directory:

| File | Description |
|------|-------------|
| `churches_ready_X-Y.json` | Churches WITH coordinates (ready for upload) |
| `churches_no_coords_X-Y.json` | Churches WITHOUT coordinates (need manual geocoding) |
| `churches_all_X-Y_timestamp.json` | All scraped churches |
| `failed_X-Y.json` | IDs that failed to scrape |

## Configuration (.env)

```env
# Scraping settings
REQUEST_DELAY=1000      # ms between requests (be respectful!)
START_ID=1              # First temple ID to scrape
END_ID=4100             # Last temple ID to scrape

# Default denomination (most are Orthodox)
DEFAULT_DENOMINATION=Bulgarian Orthodox

# API settings (for upload)
API_URL=http://localhost:5000/api
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_password
```

## Rate Limiting

Please be respectful of the hramove.bg server:
- Default delay: 1000ms between requests
- Don't run multiple scrapers simultaneously
- Consider scraping in smaller batches

## Data Quality Notes

1. **Coordinates**: Not all temples have GPS coordinates on the source site. Churches without coordinates are saved separately and can be geocoded manually or via the Google/OSM geocoding API.

2. **Duplicates**: The upload script checks for duplicates by name before inserting.

3. **Translation**: The backend auto-translates Bulgarian text to English, so only `bg` fields are populated.

## Troubleshooting

### Encoding issues
The scraper handles both UTF-8 and Windows-1251 encoding automatically.

### 404 errors
Many IDs don't exist (gaps in the numbering). These are logged as "not found" and skipped.

### Connection timeouts
Increase the timeout in scraper.js if you experience network issues.
