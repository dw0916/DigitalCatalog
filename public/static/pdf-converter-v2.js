// PDF to Image Converter using PDF.js with IndexedDB storage
(function() {
  'use strict';
  
  // PDF.js configuration
  if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }
  
  // IndexedDB helper
  const DBHelper = {
    dbName: 'PDFStorage',
    dbVersion: 1,
    storeName: 'pdfImages',
    
    openDB: function() {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open(this.dbName, this.dbVersion);
        
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
        
        request.onupgradeneeded = (event) => {
          const db = event.target.result;
          if (!db.objectStoreNames.contains(this.storeName)) {
            db.createObjectStore(this.storeName, { keyPath: 'id' });
          }
        };
      });
    },
    
    saveData: async function(key, data) {
      const db = await this.openDB();
      const transaction = db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      
      return new Promise((resolve, reject) => {
        const request = store.put({ id: key, data: data });
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    },
    
    getData: async function(key) {
      const db = await this.openDB();
      const transaction = db.transaction([this.storeName], 'readonly');
      const store = transaction.objectStore(this.storeName);
      
      return new Promise((resolve, reject) => {
        const request = store.get(key);
        request.onsuccess = () => resolve(request.result ? request.result.data : null);
        request.onerror = () => reject(request.error);
      });
    },
    
    deleteData: async function(key) {
      const db = await this.openDB();
      const transaction = db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      
      return new Promise((resolve, reject) => {
        const request = store.delete(key);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    }
  };
  
  window.PDFConverter = {
    // Convert PDF to images with optimized settings
    convertToImages: async function(pdfFile, options = {}) {
      const {
        scale = 1.5, // Reduced scale for smaller file size
        maxWidth = 1000,
        maxHeight = 1400,
        imageQuality = 0.85, // Reduced quality for smaller size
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
          
          // Create canvas with size limits
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          
          // Apply max dimensions
          let width = viewport.width;
          let height = viewport.height;
          
          if (width > maxWidth) {
            height = (maxWidth / width) * height;
            width = maxWidth;
          }
          if (height > maxHeight) {
            width = (maxHeight / height) * width;
            height = maxHeight;
          }
          
          canvas.width = width;
          canvas.height = height;
          
          // Render page with adjusted viewport
          const scaledViewport = page.getViewport({ scale: width / viewport.width * scale });
          await page.render({
            canvasContext: context,
            viewport: scaledViewport
          }).promise;
          
          // Convert to blob with compression
          const blob = await this.canvasToBlob(canvas, 'image/jpeg', imageQuality);
          
          // Create smaller data URL for preview
          const previewCanvas = document.createElement('canvas');
          const previewContext = previewCanvas.getContext('2d');
          previewCanvas.width = 200;
          previewCanvas.height = 280;
          previewContext.drawImage(canvas, 0, 0, 200, 280);
          const previewUrl = previewCanvas.toDataURL('image/jpeg', 0.5);
          
          // Convert blob to data URL
          const dataUrl = await this.blobToDataUrl(blob);
          
          images.push({
            pageNumber: pageNum,
            blob: blob,
            dataUrl: dataUrl,
            previewUrl: previewUrl,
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
    canvasToBlob: function(canvas, type = 'image/jpeg', quality = 0.85) {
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
    
    // Save images using IndexedDB for large files
    saveImages: async function(images, pdfId) {
      const savedImages = [];
      
      try {
        // Save metadata
        const metadata = {
          id: pdfId,
          pageCount: images.length,
          savedAt: new Date().toISOString()
        };
        
        await DBHelper.saveData(`${pdfId}_metadata`, metadata);
        
        // Save each image
        for (const image of images) {
          const key = `${pdfId}_page_${image.pageNumber}`;
          
          // Save to IndexedDB
          await DBHelper.saveData(key, {
            pageNumber: image.pageNumber,
            dataUrl: image.dataUrl,
            width: image.width,
            height: image.height
          });
          
          savedImages.push({
            pageNumber: image.pageNumber,
            url: image.dataUrl,
            width: image.width,
            height: image.height
          });
        }
        
        console.log(`Saved ${savedImages.length} images to IndexedDB`);
        
      } catch (error) {
        console.error('Error saving to IndexedDB, falling back to memory:', error);
        
        // Fallback: just return the data URLs
        for (const image of images) {
          savedImages.push({
            pageNumber: image.pageNumber,
            url: image.dataUrl,
            width: image.width,
            height: image.height
          });
        }
      }
      
      return savedImages;
    },
    
    // Load saved images from IndexedDB
    loadImages: async function(pdfId) {
      try {
        const metadata = await DBHelper.getData(`${pdfId}_metadata`);
        if (!metadata) return null;
        
        const images = [];
        
        for (let i = 1; i <= metadata.pageCount; i++) {
          const imageData = await DBHelper.getData(`${pdfId}_page_${i}`);
          if (imageData) {
            images.push({
              pageNumber: i,
              url: imageData.dataUrl,
              width: imageData.width,
              height: imageData.height
            });
          }
        }
        
        return images;
        
      } catch (error) {
        console.error('Error loading from IndexedDB:', error);
        return null;
      }
    },
    
    // Clear saved images from IndexedDB
    clearImages: async function(pdfId) {
      try {
        const metadata = await DBHelper.getData(`${pdfId}_metadata`);
        if (!metadata) return;
        
        for (let i = 1; i <= metadata.pageCount; i++) {
          await DBHelper.deleteData(`${pdfId}_page_${i}`);
        }
        
        await DBHelper.deleteData(`${pdfId}_metadata`);
        
        console.log(`Cleared ${metadata.pageCount} images from IndexedDB`);
        
      } catch (error) {
        console.error('Error clearing from IndexedDB:', error);
      }
    }
  };
  
  console.log('✅ PDF Converter V2 (with IndexedDB) initialized');
})();