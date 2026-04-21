# Admin Guide - Church Management

This guide explains how to use the admin console to manage churches and liturgy schedules on the Bulgaria Church Map platform.

---

## Table of Contents

1. [Accessing the Admin Console](#accessing-the-admin-console)
2. [Adding a New Church](#adding-a-new-church)
3. [Managing Liturgy Schedules](#managing-liturgy-schedules)
4. [Editing Church Information](#editing-church-information)
5. [Deleting Churches and Liturgies](#deleting-churches-and-liturgies)
6. [Best Practices](#best-practices)
7. [Troubleshooting](#troubleshooting)

---

## Accessing the Admin Console

### Step 1: Login
1. Navigate to the website homepage
2. Click **"Admin Login"** in the header navigation
3. Enter your admin credentials:
   - **Email:** Your admin email address
   - **Password:** Your admin password
4. Click **"Login"**

### Step 2: Navigate to Admin Console
- After successful login, you'll be redirected to the Admin Dashboard
- The admin console is only accessible to users with admin role

**Security Note:** Keep your admin credentials secure. Do not share them with unauthorized users.

---

## Adding a New Church

### Step 1: Open Church Form
1. From the Admin Dashboard, click **"Add New Church"**
2. You'll see a form with Bulgarian and English input fields

### Step 2: Enter Church Name
Enter the church name in both languages:

**Bulgarian Name (required):**
- Example: `Света София`
- 2-100 characters

**English Name (required):**
- Example: `Saint Sofia`
- 2-100 characters

### Step 3: Set Church Location

The map will display with a draggable pin at the center of Bulgaria.

**To set the exact location:**
1. **Option A - Search by address:**
   - Enter the church address in the search box
   - Click the suggested location
   - The pin will move to that location

2. **Option B - Manual placement:**
   - Click directly on the map where the church is located
   - The pin will move to that position

3. **Option C - Enter coordinates manually:**
   - If you have exact coordinates, enter them in the fields:
     - **Latitude:** (e.g., `42.6977`)
     - **Longitude:** (e.g., `23.3219`)

**Finding Coordinates:**
- You can use Google Maps to find coordinates:
  1. Right-click on the church location in Google Maps
  2. Click "What's here?"
  3. Copy the coordinates (first number is latitude, second is longitude)

**Validation:**
- Latitude must be between -90 and 90
- Longitude must be between -180 and 180
- For Bulgaria, typical ranges are:
  - Latitude: 41.2° to 44.2°
  - Longitude: 22.3° to 28.6°

### Step 4: Enter Address
Enter the full church address in both languages:

**Bulgarian Address (required):**
- Example: `пл. Александър Батенберг, София 1000`
- Include street, city, and postal code
- 5-200 characters

**English Address (required):**
- Example: `Alexander Battenberg Square, Sofia 1000`
- Transliterate Bulgarian names if no official English version exists
- 5-200 characters

### Step 5: Add Description (Optional)
Provide a brief description of the church:

**Bulgarian Description:**
- Example: `Древна църква, построена през VI век. Известна със своята византийска архитектура.`
- Historical information, architectural style, significance
- Maximum 1000 characters

**English Description:**
- Example: `Ancient church built in the 6th century. Known for its Byzantine architecture.`
- Maximum 1000 characters

### Step 6: Select Denomination
Choose the church denomination from the dropdown:
- `Bulgarian Orthodox` (default)
- `Old Calendar Orthodox`
- `Catholic`
- `Other`

### Step 7: Add Church Image (Optional)
You can add a photo of the church:

**Option 1 - Provide Image URL:**
- Enter the direct URL to an image hosted online
- Example: `https://example.com/church-photo.jpg`
- Supported formats: JPG, PNG, WebP
- Recommended size: 800x600 pixels or larger

**Option 2 - No Image:**
- Leave the field blank
- A default church icon will be displayed

**Finding Image URLs:**
- Use Wikimedia Commons for free church images
- Make sure you have rights to use the image
- Right-click on an image and select "Copy Image Address"

### Step 8: Save Church
1. Review all information for accuracy
2. Click **"Save Church"**
3. You'll see a confirmation message
4. The new church will appear on the map immediately

---

## Managing Liturgy Schedules

After adding a church, you need to configure its liturgy times. There are three types of liturgy schedules:

### Type 1: Weekly Recurring Liturgies

For regular weekly services (e.g., Sunday Liturgy, Wednesday Vespers).

**Steps:**
1. Click **"Add Liturgy Schedule"** for the church
2. Select **"Weekly Recurring"** as the type
3. Choose the day of week:
   - Sunday, Monday, Tuesday, Wednesday, Thursday, Friday, Saturday
4. Enter the time:
   - Format: `HH:MM` (24-hour format)
   - Example: `09:00` for 9:00 AM, `18:00` for 6:00 PM
5. Enter liturgy type in both languages:
   - **Bulgarian:** `Божествена Литургия`, `Вечерня`, `Утреня`
   - **English:** `Divine Liturgy`, `Vespers`, `Matins`
6. Add description (optional):
   - Example (BG): `Неделна служба`
   - Example (EN): `Sunday service`
7. Click **"Save Liturgy"**

**Example:**
- Day: Sunday
- Time: 09:00
- Type (BG): Божествена Литургия
- Type (EN): Divine Liturgy

### Type 2: Special Date Liturgies

For one-time or annual holiday services.

**Steps:**
1. Click **"Add Liturgy Schedule"** for the church
2. Select **"Special Date"** as the type
3. Choose the date and time:
   - Select date from calendar
   - Enter time in `HH:MM` format
   - Example: `2026-12-24 18:00` (Christmas Eve at 6:00 PM)
4. Enter liturgy type in both languages:
   - **Bulgarian:** `Коледна вечерня`, `Великденска утреня`
   - **English:** `Christmas Eve Vespers`, `Easter Matins`
5. Add description (optional):
   - Include special instructions or notes
6. Click **"Save Liturgy"**

**Common Special Dates:**
- Christmas Eve (December 24)
- Christmas (December 25)
- New Year (January 1)
- Epiphany (January 6)
- Good Friday (varies)
- Easter (varies)
- Saint's feast days

### Type 3: Monthly Recurring Liturgies

For services that repeat on specific days each month.

**Steps:**
1. Click **"Add Liturgy Schedule"** for the church
2. Select **"Monthly Recurring"** as the type
3. Choose the pattern from dropdown:
   - `first-sunday` - First Sunday of each month
   - `first-saturday` - First Saturday of each month
   - `last-sunday` - Last Sunday of each month
   - `last-saturday` - Last Saturday of each month
   - Custom patterns may be available
4. Enter the time:
   - Format: `HH:MM`
   - Example: `09:00`
5. Enter liturgy type in both languages:
   - **Bulgarian:** `Панихида`, `Молебен`
   - **English:** `Memorial Service`, `Prayer Service`
6. Add description (optional):
   - Example: `Панихида за здравето`
7. Click **"Save Liturgy"**

**Example:**
- Pattern: First Saturday of each month
- Time: 09:00
- Type (BG): Панихида
- Type (EN): Memorial Service

---

## Editing Church Information

### Editing Church Details
1. From the Admin Dashboard, find the church in the list
2. Click the **"Edit"** button next to the church name
3. Modify any fields (name, location, address, description, image)
4. The map will allow you to reposition the pin if needed
5. Click **"Save Changes"**

### Editing Liturgy Schedules
1. From the church's detail page, find the liturgy in the list
2. Click the **"Edit"** button next to the liturgy
3. Modify any fields (type, time, day, description)
4. Click **"Save Changes"**

**Note:** Changing a liturgy's type (weekly → special) will reset associated fields.

---

## Deleting Churches and Liturgies

### Deleting a Liturgy Schedule
1. Find the liturgy in the church's liturgy list
2. Click the **"Delete"** button (trash icon)
3. Confirm the deletion in the popup dialog
4. The liturgy will be removed immediately

**Warning:** Deleted liturgies cannot be recovered. User attendance records for this liturgy will also be removed.

### Deleting a Church
1. From the Admin Dashboard, find the church in the list
2. Click the **"Delete"** button (trash icon)
3. Confirm the deletion in the popup dialog
4. Enter the church name to confirm (safety measure)
5. Click **"Confirm Delete"**

**Warning:** 
- Deleting a church also deletes all its liturgy schedules
- User attendance records for this church will be removed
- This action cannot be undone
- Only delete churches if absolutely necessary

---

## Best Practices

### Data Entry Standards

**1. Consistency:**
- Use consistent naming conventions
- For Bulgarian, use proper Cyrillic spelling
- For English, use standard transliteration

**2. Accuracy:**
- Double-check coordinates on the map
- Verify addresses with Google Maps
- Confirm liturgy times with the church

**3. Completeness:**
- Always fill both Bulgarian and English fields
- Provide descriptions when available
- Add images when possible

**4. Time Format:**
- Always use 24-hour format (18:00, not 6:00 PM)
- Use leading zeros (09:00, not 9:00)

### Regular Maintenance

**Weekly:**
- Review and update special date liturgies for upcoming holidays
- Check for user reports of incorrect information

**Monthly:**
- Verify recurring liturgy patterns are still accurate
- Update church descriptions if renovations occurred

**Annually:**
- Review all special date liturgies for the new year
- Update church images if building exterior changed

### Image Guidelines

**Preferred:**
- High resolution (at least 800x600)
- Clear view of the church exterior
- Taken in good lighting
- No watermarks or text overlays

**Avoid:**
- Blurry or low-quality images
- Images with people in focus
- Heavily filtered or edited images
- Copyrighted images without permission

---

## Troubleshooting

### "Church location won't update"
- **Solution:** Clear browser cache and try again
- Make sure you clicked "Save Changes" after moving the pin
- Check that coordinates are within Bulgaria's bounds

### "Can't find church on map"
- **Solution:** Use the search function by address
- Try searching in Bulgarian or English
- Use major landmarks nearby if exact address not found

### "Liturgy time isn't showing correctly"
- **Solution:** Verify time is in 24-hour format
- Check that time string has no extra spaces
- Ensure day of week is correct (Sunday = 0, not 7)

### "Image won't load"
- **Solution:** Check that URL is direct image link (ends in .jpg, .png)
- Test the URL in a new browser tab
- Ensure the image is publicly accessible (not behind login)

### "Can't delete church"
- **Solution:** You may need to delete all liturgies first
- Check that you have admin permissions
- Try refreshing the page and attempting again

### "Bulgarian text shows as ???"
- **Solution:** Make sure you're using Cyrillic keyboard
- Copy/paste from a reference if needed
- Your browser must support UTF-8 encoding

---

## Support

For technical issues or questions:
- Contact platform administrator
- Check the API documentation for error codes
- Review the project README for development setup

---

## Quick Reference

### Time Format Examples
- 9:00 AM → `09:00`
- 6:00 PM → `18:00`
- Noon → `12:00`
- Midnight → `00:00`

### Common Liturgy Types

| Bulgarian | English | When |
|-----------|---------|------|
| Божествена Литургия | Divine Liturgy | Sunday morning |
| Вечерня | Vespers | Saturday evening |
| Утреня | Matins | Sunday morning |
| Панихида | Memorial Service | Saturday morning |
| Водосвет | Blessing of Water | Epiphany |

### Major Church Holidays 2026

| Date | Bulgarian | English |
|------|-----------|---------|
| Jan 1 | Нова Година | New Year |
| Jan 6 | Богоявление | Epiphany |
| Dec 24 | Бъдни вечер | Christmas Eve |
| Dec 25 | Рождество Христово | Christmas |

(Easter dates vary - check Orthodox calendar)

---

**Last Updated:** February 16, 2026