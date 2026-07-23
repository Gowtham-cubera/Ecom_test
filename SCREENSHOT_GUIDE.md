# Screenshot Capture for Failed Scenarios

## Overview
This framework now automatically captures screenshots for failed test scenarios and stores them in organized reports.

## Features

✅ **Automatic Failure Screenshots** - Screenshots are captured automatically when a scenario fails
✅ **Dual Storage** - Saved as both files and embedded in Cucumber reports
✅ **Screenshot Gallery** - Beautiful HTML report with all failure screenshots
✅ **Organized Structure** - Screenshots stored in `reports/screenshots/` directory
✅ **Timestamped Filenames** - Easy identification of when failures occurred
✅ **Quick View** - Modal view and download options from HTML report

## How It Works

### 1. During Test Execution
When a Cucumber scenario fails:
- A full page screenshot is automatically captured
- The screenshot is saved as a PNG file in `reports/screenshots/`
- The screenshot is also embedded in the Cucumber JSON report

### 2. Screenshot File Naming
```
<scenario_name>_<ISO_TIMESTAMP>.png

Example:
✅ User_successfully_logs_in_2024-01-15T10-30-45-123.png
✅ Payment_method_validation_2024-01-15T10-35-22-456.png
```

### 3. Report Generation
A beautiful HTML report is generated with all failure screenshots at:
```
reports/screenshots-report.html
```

## Usage

### Run Tests and Generate Full Reports
```bash
npm run test:report
```
This will:
1. Execute all tests with Cucumber
2. Generate the main HTML report at `reports/html-report/index.html`
3. Generate the screenshot gallery at `reports/screenshots-report.html`

### Run Specific Tests
```bash
# Run only product tests
npm run test:product

# Run only login tests
npm run test:login

# Run signup tests
npm run test:signup
```

After running tests, generate reports:
```bash
npm run report
```

### View Screenshot Gallery
```bash
npm run report:screenshots
```

## Directory Structure

```
reports/
├── screenshots/                    # ← Failure screenshots directory (auto-created)
│   ├── User_login_failed_2024-01-15T10-30-45.png
│   ├── Product_filter_error_2024-01-15T10-35-22.png
│   └── Checkout_validation_2024-01-15T10-40-18.png
├── screenshots-report.html         # ← Screenshot gallery (auto-generated)
├── cucumber-report.html
├── cucumber-report.json
└── html-report/
    └── index.html
```

## Screenshot Report Features

### Gallery View
- Grid layout showing all failure screenshots
- Thumbnail preview of each screenshot
- Quick statistics (total failed scenarios, generation date)

### Interactive Features
- 🖼️ **View** - Click to open full-size screenshot in modal
- ⬇️ **Download** - Save individual screenshots
- 🔍 **Search** - Screenshots are organized by scenario name and timestamp
- 📱 **Responsive** - Works on desktop and mobile browsers

### Screenshot Information
Each screenshot card displays:
- Scenario name (sanitized)
- Timestamp of failure
- View and download buttons

## Implementation Details

### Files Modified
1. **hooks/hooks.js** - Added file-based screenshot capture on failure
2. **utils/generateReport.js** - Integrated screenshot report generation
3. **package.json** - Added new npm scripts

### New Files Created
1. **utils/screenshotReport.js** - Screenshot report generator
2. **SCREENSHOT_GUIDE.md** - This documentation

## Example Workflow

1. **Run tests with product tag:**
   ```bash
   npm run test:product
   ```

2. **View results:**
   - If failures occur, screenshots are automatically captured
   - Check the console output for paths

3. **Generate full report:**
   ```bash
   npm run report
   ```

4. **View screenshot gallery:**
   - Open `reports/screenshots-report.html` in a browser
   - Click on screenshots to view full size
   - Download individual screenshots as needed

## Additional Information

### Full Page Screenshots
- Screenshots capture the entire page (not just viewport)
- Useful for scrollable pages where errors might be below the fold

### Embedded in JSON Report
- Screenshots appear in the Cucumber HTML report when you click on failed scenarios
- Both the files and embedded versions serve different purposes

### Automatic Cleanup (Optional)
To clean up old screenshots:
```bash
# Remove all screenshots
rm -rf reports/screenshots/

# Remove screenshot report
rm reports/screenshots-report.html
```

## Troubleshooting

### Screenshots Not Being Saved?
1. Ensure `reports/` directory exists
2. Check file permissions for write access
3. Verify tests are actually failing (screenshots only capture on failure)

### Report Not Generating?
1. Run `npm run report` after tests complete
2. Check console output for errors
3. Verify Node.js dependencies are installed

### File Permissions Issue?
On Linux/Mac:
```bash
chmod 755 reports/
chmod 755 reports/screenshots/
```

## Best Practices

1. **Regular Cleanup** - Archive old screenshots periodically
2. **CI/CD Integration** - Include reports in build artifacts
3. **Version Control** - Add `reports/screenshots/` to `.gitignore` for large repos
4. **Analysis** - Use screenshots to debug complex failures
5. **Documentation** - Reference specific screenshots in bug reports

## Summary

Your framework now automatically:
- 📸 Captures failure screenshots
- 📁 Stores them in organized reports
- 📊 Generates beautiful gallery views
- 🎯 Makes debugging faster and easier

Run `npm run test:report` to execute tests and generate all reports in one command!
