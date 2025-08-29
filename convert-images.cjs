const fs = require('fs');
const path = require('path');

// Convert images to base64 data URLs
const imageDir = path.join(__dirname, 'public/static/catalog-images');
const outputFile = path.join(__dirname, 'src/image-data.json');

const images = [];

for (let i = 1; i <= 18; i++) {
  const filename = `page-${String(i).padStart(2, '0')}.jpg`;
  const filepath = path.join(imageDir, filename);
  
  if (fs.existsSync(filepath)) {
    const imageBuffer = fs.readFileSync(filepath);
    const base64 = imageBuffer.toString('base64');
    const dataUrl = `data:image/jpeg;base64,${base64}`;
    
    // Store only first 100 chars for testing (full would be too large)
    images.push({
      page: i,
      filename: filename,
      // For now, use the static path
      url: `/static/catalog-images/${filename}`
    });
  }
}

fs.writeFileSync(outputFile, JSON.stringify(images, null, 2));
console.log(`Created ${outputFile} with ${images.length} image references`);