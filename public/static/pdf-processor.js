// Client-side PDF to Image converter using PDF.js
class PDFProcessor {
  constructor() {
    // Ensure PDF.js is loaded
    if (typeof pdfjsLib === 'undefined') {
      console.error('PDF.js library not loaded');
      return;
    }
    
    // Configure PDF.js worker
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }
  
  async processPDF(file, language = 'ko', onProgress = null) {
    try {
      // Read PDF file
      const arrayBuffer = await this.fileToArrayBuffer(file);
      const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
      const totalPages = pdf.numPages;
      
      console.log(`Processing PDF with ${totalPages} pages`);
      
      // First upload the PDF
      const formData = new FormData();
      formData.append('pdf', file);
      formData.append('language', language);
      
      const uploadResponse = await fetch('/api/process-pdf', {
        method: 'POST',
        body: formData
      });
      
      const uploadResult = await uploadResponse.json();
      
      if (!uploadResult.success) {
        throw new Error(uploadResult.error || 'Failed to upload PDF');
      }
      
      const catalogId = uploadResult.version;
      
      // Process each page
      const results = [];
      for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
        if (onProgress) {
          onProgress({
            current: pageNum,
            total: totalPages,
            percent: Math.round((pageNum / totalPages) * 100)
          });
        }
        
        // Render page to canvas
        const page = await pdf.getPage(pageNum);
        
        // Full-size image
        const fullImage = await this.renderPageToImage(page, 2.0); // 2x scale for quality
        
        // Thumbnail
        const thumbnail = await this.renderPageToImage(page, 0.5); // 0.5x scale for thumbnail
        
        // Upload both images
        const pageFormData = new FormData();
        pageFormData.append('image', fullImage, `page-${pageNum}.jpg`);
        pageFormData.append('thumbnail', thumbnail, `thumb-${pageNum}.jpg`);
        pageFormData.append('catalogId', catalogId);
        pageFormData.append('pageNumber', pageNum);
        pageFormData.append('language', language);
        
        const pageResponse = await fetch('/api/convert-page', {
          method: 'POST',
          body: pageFormData
        });
        
        const pageResult = await pageResponse.json();
        results.push(pageResult);
        
        // Small delay to avoid overwhelming the server
        await this.delay(100);
      }
      
      return {
        success: true,
        catalogId: uploadResult.catalogId,
        version: catalogId,
        totalPages,
        pages: results
      };
      
    } catch (error) {
      console.error('PDF processing error:', error);
      throw error;
    }
  }
  
  async renderPageToImage(page, scale = 1.0) {
    const viewport = page.getViewport({ scale });
    
    // Create canvas
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    
    // Render PDF page to canvas
    await page.render({
      canvasContext: context,
      viewport: viewport
    }).promise;
    
    // Convert canvas to blob
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob);
      }, 'image/jpeg', 0.85); // 85% quality for good balance
    });
  }
  
  fileToArrayBuffer(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });
  }
  
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
  
  // Optimize image size
  async optimizeImage(blob, maxWidth = 1920, maxHeight = 1080) {
    return new Promise((resolve) => {
      const img = new Image();
      const url = URL.createObjectURL(blob);
      
      img.onload = () => {
        URL.revokeObjectURL(url);
        
        // Calculate new dimensions
        let width = img.width;
        let height = img.height;
        
        if (width > maxWidth || height > maxHeight) {
          const aspectRatio = width / height;
          
          if (width > maxWidth) {
            width = maxWidth;
            height = width / aspectRatio;
          }
          
          if (height > maxHeight) {
            height = maxHeight;
            width = height * aspectRatio;
          }
        }
        
        // Create canvas for resizing
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);
        
        // Convert to blob
        canvas.toBlob((optimizedBlob) => {
          resolve(optimizedBlob);
        }, 'image/jpeg', 0.9);
      };
      
      img.src = url;
    });
  }
}

// Export for use in other scripts
window.PDFProcessor = PDFProcessor;