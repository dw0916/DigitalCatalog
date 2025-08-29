// PDF to Image Converter using PDF.js
(function() {
  'use strict';
  
  // PDF.js configuration
  if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }
  
  window.PDFConverter = {
    // Convert PDF to images
    convertToImages: async function(pdfFile, options = {}) {
      const {
        scale = 2.0, // Higher scale for better quality
        maxWidth = 1200,
        maxHeight = 1600,
        onProgress = null
      } = options;
      
      try {
        console.log('Starting PDF conversion...');
        
        // Load PDF
        const arrayBuffer = await this.fileToArrayBuffer(pdfFile);
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        
        console.log(`PDF loaded: ${pdf.numPages} pages`);
        
        const images = [];
        
        // Convert each page
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          console.log(`Converting page ${pageNum}/${pdf.numPages}...`);
          
          const page = await pdf.getPage(pageNum);
          const viewport = page.getViewport({ scale });
          
          // Create canvas
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          
          // Render page
          await page.render({
            canvasContext: context,
            viewport: viewport
          }).promise;
          
          // Convert to blob
          const blob = await this.canvasToBlob(canvas, 'image/jpeg', 0.95);
          
          // Create data URL for immediate display
          const dataUrl = await this.blobToDataUrl(blob);
          
          images.push({
            pageNumber: pageNum,
            blob: blob,
            dataUrl: dataUrl,
            width: canvas.width,
            height: canvas.height
          });
          
          // Report progress
          if (onProgress) {
            const progress = Math.round((pageNum / pdf.numPages) * 100);
            onProgress(progress, pageNum, pdf.numPages);
          }
        }
        
        console.log('PDF conversion completed!');
        return images;
        
      } catch (error) {
        console.error('PDF conversion error:', error);
        throw error;
      }
    },
    
    // Convert file to array buffer
    fileToArrayBuffer: function(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsArrayBuffer(file);
      });
    },
    
    // Convert canvas to blob
    canvasToBlob: function(canvas, type = 'image/jpeg', quality = 0.95) {
      return new Promise((resolve) => {
        canvas.toBlob(resolve, type, quality);
      });
    },
    
    // Convert blob to data URL
    blobToDataUrl: function(blob) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    },
    
    // Save images to storage (simulated)
    saveImages: async function(images, pdfId) {
      const savedImages = [];
      
      for (const image of images) {
        // In a real implementation, this would upload to cloud storage
        // For now, we'll store in localStorage (limited to ~10MB total)
        const key = `pdf_${pdfId}_page_${image.pageNumber}`;
        
        try {
          // Store smaller version in localStorage as demo
          localStorage.setItem(key, image.dataUrl);
          
          savedImages.push({
            pageNumber: image.pageNumber,
            url: image.dataUrl,
            width: image.width,
            height: image.height
          });
        } catch (e) {
          console.warn(`Could not save page ${image.pageNumber} to localStorage:`, e);
          // Continue with data URL
          savedImages.push({
            pageNumber: image.pageNumber,
            url: image.dataUrl,
            width: image.width,
            height: image.height
          });
        }
      }
      
      // Save metadata
      localStorage.setItem(`pdf_${pdfId}_metadata`, JSON.stringify({
        id: pdfId,
        pageCount: images.length,
        savedAt: new Date().toISOString()
      }));
      
      return savedImages;
    },
    
    // Load saved images
    loadImages: function(pdfId) {
      const metadata = localStorage.getItem(`pdf_${pdfId}_metadata`);
      if (!metadata) return null;
      
      const meta = JSON.parse(metadata);
      const images = [];
      
      for (let i = 1; i <= meta.pageCount; i++) {
        const dataUrl = localStorage.getItem(`pdf_${pdfId}_page_${i}`);
        if (dataUrl) {
          images.push({
            pageNumber: i,
            url: dataUrl
          });
        }
      }
      
      return images;
    },
    
    // Clear saved images
    clearImages: function(pdfId) {
      const metadata = localStorage.getItem(`pdf_${pdfId}_metadata`);
      if (!metadata) return;
      
      const meta = JSON.parse(metadata);
      
      for (let i = 1; i <= meta.pageCount; i++) {
        localStorage.removeItem(`pdf_${pdfId}_page_${i}`);
      }
      
      localStorage.removeItem(`pdf_${pdfId}_metadata`);
    }
  };
  
  console.log('✅ PDF Converter initialized');
})();