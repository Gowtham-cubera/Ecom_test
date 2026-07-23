// utils/screenshotReport.js
// Generates an HTML report displaying all failure screenshots

const fs = require("fs");
const path = require("path");

function generateScreenshotReport() {
  const screenshotsDir = path.join(process.cwd(), "reports", "screenshots");
  const reportPath = path.join(process.cwd(), "reports", "screenshots-report.html");

  // Check if screenshots directory exists
  if (!fs.existsSync(screenshotsDir)) {
    console.log("📁 No screenshots directory found. No failed scenarios captured yet.");
    return;
  }

  // Get all PNG files from screenshots directory
  const files = fs.readdirSync(screenshotsDir).filter(file => file.endsWith(".png"));

  if (files.length === 0) {
    console.log("📁 No failure screenshots found.");
    return;
  }

  // Sort files by modification time (newest first)
  const sortedFiles = files.sort((a, b) => {
    const statsA = fs.statSync(path.join(screenshotsDir, a));
    const statsB = fs.statSync(path.join(screenshotsDir, b));
    return statsB.mtime - statsA.mtime;
  });

  // Generate HTML report
  const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Failure Screenshots Report</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: #333;
      min-height: 100vh;
      padding: 30px 20px;
    }
    
    .container {
      max-width: 1200px;
      margin: 0 auto;
      background: white;
      border-radius: 10px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
      padding: 40px;
    }
    
    .header {
      text-align: center;
      margin-bottom: 40px;
      border-bottom: 3px solid #667eea;
      padding-bottom: 20px;
    }
    
    .header h1 {
      color: #667eea;
      font-size: 2.5em;
      margin-bottom: 10px;
    }
    
    .header p {
      color: #666;
      font-size: 1.1em;
    }
    
    .stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 40px;
    }
    
    .stat-box {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 20px;
      border-radius: 8px;
      text-align: center;
      box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
    }
    
    .stat-box .number {
      font-size: 2.5em;
      font-weight: bold;
      margin-bottom: 10px;
    }
    
    .stat-box .label {
      font-size: 0.95em;
      opacity: 0.9;
    }
    
    .gallery {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 30px;
    }
    
    .screenshot-card {
      background: white;
      border: 1px solid #eee;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }
    
    .screenshot-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
    }
    
    .screenshot-image {
      width: 100%;
      height: 250px;
      object-fit: cover;
      background: #f5f5f5;
      cursor: pointer;
    }
    
    .screenshot-info {
      padding: 15px;
      background: #fafafa;
    }
    
    .screenshot-title {
      color: #333;
      font-weight: 600;
      margin-bottom: 8px;
      word-break: break-word;
      font-size: 0.95em;
    }
    
    .screenshot-time {
      color: #999;
      font-size: 0.85em;
      margin-bottom: 10px;
    }
    
    .screenshot-actions {
      display: flex;
      gap: 10px;
    }
    
    .btn {
      flex: 1;
      padding: 8px 12px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.85em;
      text-align: center;
      text-decoration: none;
      transition: all 0.3s ease;
    }
    
    .btn-view {
      background: #667eea;
      color: white;
    }
    
    .btn-view:hover {
      background: #5568d3;
    }
    
    .btn-download {
      background: #764ba2;
      color: white;
    }
    
    .btn-download:hover {
      background: #653a8a;
    }
    
    .modal {
      display: none;
      position: fixed;
      z-index: 1000;
      left: 0;
      top: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.7);
      animation: fadeIn 0.3s ease;
    }
    
    .modal.active {
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .modal-content {
      max-width: 90vw;
      max-height: 90vh;
      position: relative;
      background: white;
      border-radius: 10px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
    }
    
    .modal-image {
      width: 100%;
      height: 100%;
      object-fit: contain;
      max-width: 85vw;
      max-height: 85vh;
      border-radius: 10px;
    }
    
    .modal-close {
      position: absolute;
      top: -40px;
      right: 0;
      font-size: 2em;
      font-weight: bold;
      color: white;
      cursor: pointer;
      transition: color 0.3s ease;
    }
    
    .modal-close:hover {
      color: #ccc;
    }
    
    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #999;
    }
    
    .empty-state-icon {
      font-size: 3em;
      margin-bottom: 20px;
    }
    
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    
    .footer {
      text-align: center;
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #eee;
      color: #999;
      font-size: 0.9em;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🎬 Failure Screenshots Report</h1>
      <p>Visual evidence of test failures from automated test execution</p>
    </div>
    
    <div class="stats">
      <div class="stat-box">
        <div class="number">${files.length}</div>
        <div class="label">Failed Scenarios</div>
      </div>
      <div class="stat-box">
        <div class="number">${new Date().toLocaleDateString()}</div>
        <div class="label">Generated Date</div>
      </div>
    </div>
    
    ${
      files.length > 0
        ? `
    <div class="gallery">
      ${sortedFiles
        .map((file, index) => {
          const filePath = path.join(screenshotsDir, file);
          const stats = fs.statSync(filePath);
          const timestamp = new Date(stats.mtime).toLocaleString();
          const scenarioName = file.replace(".png", "").replace(/_\d{4}-\d{2}-\d{2}T/, " - ");

          return `
        <div class="screenshot-card">
          <img class="screenshot-image" src="screenshots/${file}" alt="${file}" onclick="openModal(this)">
          <div class="screenshot-info">
            <div class="screenshot-title">${scenarioName}</div>
            <div class="screenshot-time">${timestamp}</div>
            <div class="screenshot-actions">
              <button class="btn btn-view" onclick="openModal(document.querySelector('[alt=\\'${file}\\']'))">View</button>
              <a href="screenshots/${file}" download class="btn btn-download">Download</a>
            </div>
          </div>
        </div>
      `;
        })
        .join("")}
    </div>
    `
        : `
    <div class="empty-state">
      <div class="empty-state-icon">✅</div>
      <h2>No Failed Screenshots</h2>
      <p>All tests passed! No failure screenshots were captured.</p>
    </div>
    `
    }
    
    <div class="footer">
      <p>Generated by Playwright BDD Framework | ${new Date().toLocaleString()}</p>
    </div>
  </div>
  
  <div id="modal" class="modal">
    <div class="modal-content">
      <span class="modal-close" onclick="closeModal()">&times;</span>
      <img id="modalImage" class="modal-image" src="" alt="">
    </div>
  </div>
  
  <script>
    function openModal(imgElement) {
      const modal = document.getElementById('modal');
      const modalImg = document.getElementById('modalImage');
      modalImg.src = imgElement.src;
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
    
    function closeModal() {
      const modal = document.getElementById('modal');
      modal.classList.remove('active');
      document.body.style.overflow = 'auto';
    }
    
    // Close modal when clicking outside the image
    document.getElementById('modal').addEventListener('click', function(event) {
      if (event.target === this) {
        closeModal();
      }
    });
    
    // Close modal with Escape key
    document.addEventListener('keydown', function(event) {
      if (event.key === 'Escape') {
        closeModal();
      }
    });
  </script>
</body>
</html>
  `;

  // Write HTML report
  fs.writeFileSync(reportPath, htmlContent);
  console.log(`\n📊 Screenshot report generated: reports/screenshots-report.html`);
  console.log(`📸 Total failure screenshots: ${files.length}`);
}

module.exports = { generateScreenshotReport };
