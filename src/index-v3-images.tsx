import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'
import pdfApp from './pdf-handler'

const app = new Hono()

// Enable CORS
app.use('/api/*', cors())

// Mount PDF handler
app.route('/', pdfApp)

// Serve static files
app.use('/static/*', serveStatic({ root: './public' }))
app.use('/assets/*', serveStatic({ root: './public' }))

// Main flipbook application V3 - Image-based version
app.get('/', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="ko">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>액티부키 | 디지털 카탈로그</title>
        
        <!-- Favicon -->
        <link rel="icon" type="image/svg+xml" href="/static/favicon.svg">
        
        <!-- TailwindCSS -->
        <script src="https://cdn.tailwindcss.com"></script>
        
        <!-- Font Awesome -->
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        
        <!-- jQuery and Turn.js -->
        <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
        <script src="/static/turn.min.js"></script>
        
        <!-- Custom Styles -->
        <link href="/static/flipbook.css" rel="stylesheet">
        
        <style>
          /* Tailwind Config */
          :root {
            --activbook-blue: #1E3A8A;
            --activbook-green: #059669;
            --activbook-dark: #1e293b;
            --activbook-light: #f8fafc;
          }
          
          /* Loading Screen */
          .loading-screen {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(135deg, var(--activbook-blue) 0%, var(--activbook-green) 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 9999;
            transition: opacity 0.5s ease;
          }
          
          .loading-content {
            text-align: center;
            color: white;
          }
          
          .loader {
            border: 3px solid rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            border-top: 3px solid white;
            width: 50px;
            height: 50px;
            animation: spin 1s linear infinite;
            margin: 0 auto 20px;
          }
          
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          /* Page image styles */
          .page-image-container img {
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
          }
          
          /* Custom scrollbar */
          ::-webkit-scrollbar {
            width: 8px;
            height: 8px;
          }
          
          ::-webkit-scrollbar-track {
            background: var(--activbook-light);
          }
          
          ::-webkit-scrollbar-thumb {
            background: var(--activbook-blue);
            border-radius: 4px;
          }
        </style>
    </head>
    <body class="bg-gradient-to-br from-slate-50 to-slate-100 overflow-hidden">
        <!-- Loading Screen -->
        <div id="loadingScreen" class="loading-screen">
            <div class="loading-content">
                <div class="loader"></div>
                <h2 class="text-2xl font-bold mb-2">액티부키</h2>
                <p class="text-sm opacity-90">카탈로그 이미지를 불러오는 중...</p>
            </div>
        </div>
        
        <!-- PDF Upload Section -->
        <div id="pdfUploadSection" class="fixed top-4 right-4 z-50 bg-white rounded-lg shadow-lg p-4 hidden">
            <h3 class="text-sm font-bold mb-2">PDF/이미지 업로드</h3>
            <input type="file" id="pdfFileInput" accept=".pdf,image/*" multiple class="text-xs mb-2">
            <button id="loadPdfBtn" class="bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700">
                불러오기
            </button>
            <button id="closePdfUpload" class="ml-2 text-gray-500 hover:text-gray-700">
                <i class="fas fa-times"></i>
            </button>
        </div>
        
        <!-- Header Navigation -->
        <header id="header" class="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-sm shadow-lg z-50 transform -translate-y-full transition-transform duration-500">
            <div class="container mx-auto px-4 py-3">
                <div class="flex items-center justify-between">
                    <!-- Logo -->
                    <div class="flex items-center space-x-3">
                        <div class="w-10 h-10 bg-gradient-to-br from-blue-600 to-green-600 rounded-lg flex items-center justify-center">
                            <span class="text-white font-bold text-xl">A</span>
                        </div>
                        <div>
                            <h1 class="text-xl font-bold text-gray-800">액티부키</h1>
                            <p class="text-xs text-gray-500">Digital Catalog 2025</p>
                        </div>
                    </div>
                    
                    <!-- Controls -->
                    <div class="flex items-center space-x-2 md:space-x-4">
                        <!-- Upload Button -->
                        <button id="uploadBtn" class="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors" title="PDF/이미지 업로드">
                            <i class="fas fa-upload"></i>
                        </button>
                        
                        <!-- Page Navigation -->
                        <div class="flex items-center bg-gray-100 rounded-lg px-3 py-2">
                            <button id="prevPage" class="p-1 hover:text-blue-600 transition-colors" title="이전 페이지">
                                <i class="fas fa-chevron-left"></i>
                            </button>
                            <span class="mx-3 text-sm font-medium">
                                <input id="currentPageInput" type="number" min="1" max="18" value="1" class="w-12 text-center bg-transparent outline-none focus:bg-white focus:rounded px-1" />
                                <span class="text-gray-500"> / 18</span>
                            </span>
                            <button id="nextPage" class="p-1 hover:text-blue-600 transition-colors" title="다음 페이지">
                                <i class="fas fa-chevron-right"></i>
                            </button>
                        </div>
                        
                        <!-- View Controls -->
                        <div class="flex items-center space-x-1 bg-gray-100 rounded-lg px-2 py-1">
                            <button id="zoomOut" class="p-2 hover:text-blue-600 transition-colors" title="축소">
                                <i class="fas fa-search-minus"></i>
                            </button>
                            <button id="zoomReset" class="p-2 hover:text-blue-600 transition-colors" title="원본 크기">
                                <i class="fas fa-compress"></i>
                            </button>
                            <button id="zoomIn" class="p-2 hover:text-blue-600 transition-colors" title="확대">
                                <i class="fas fa-search-plus"></i>
                            </button>
                        </div>
                        
                        <!-- Fullscreen -->
                        <button id="fullscreenBtn" class="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors" title="전체화면">
                            <i class="fas fa-expand"></i>
                        </button>
                    </div>
                </div>
            </div>
        </header>
        
        <!-- Main Flipbook Container -->
        <main class="h-screen flex items-center justify-center p-4 pt-20">
            <div id="flipbookContainer" class="relative opacity-0 transition-opacity duration-1000">
                <!-- Shadow Effect -->
                <div class="absolute -bottom-8 left-1/2 transform -translate-x-1/2 w-full h-12 bg-black/10 blur-2xl rounded-full"></div>
                
                <!-- Flipbook -->
                <div id="flipbook" class="flipbook">
                    <!-- Image pages will be dynamically loaded here -->
                </div>
                
                <!-- Touch Hints -->
                <div id="touchHints" class="absolute top-1/2 left-0 right-0 flex justify-between px-4 pointer-events-none opacity-0 transition-opacity">
                    <div class="text-white bg-black/50 rounded-full p-3 animate-pulse">
                        <i class="fas fa-chevron-left"></i>
                    </div>
                    <div class="text-white bg-black/50 rounded-full p-3 animate-pulse">
                        <i class="fas fa-chevron-right"></i>
                    </div>
                </div>
            </div>
        </main>
        
        <!-- Scripts -->
        <script>
          // PDF/Image upload handler
          document.addEventListener('DOMContentLoaded', function() {
            const uploadBtn = document.getElementById('uploadBtn');
            const pdfUploadSection = document.getElementById('pdfUploadSection');
            const closePdfUpload = document.getElementById('closePdfUpload');
            const pdfFileInput = document.getElementById('pdfFileInput');
            const loadPdfBtn = document.getElementById('loadPdfBtn');
            
            // Show upload section
            uploadBtn?.addEventListener('click', function() {
              pdfUploadSection?.classList.toggle('hidden');
            });
            
            // Close upload section
            closePdfUpload?.addEventListener('click', function() {
              pdfUploadSection?.classList.add('hidden');
            });
            
            // Load PDF/Images
            loadPdfBtn?.addEventListener('click', async function() {
              const files = pdfFileInput?.files;
              if (files && files.length > 0) {
                console.log('Loading files:', files.length);
                
                // Check if PDF or images
                const file = files[0];
                if (file.type === 'application/pdf') {
                  // Handle PDF
                  console.log('Loading PDF:', file.name);
                  
                  // Upload PDF to server for processing
                  const formData = new FormData();
                  formData.append('pdf', file);
                  
                  // Fetch images from API
                  try {
                    const response = await fetch('/api/pdf-images');
                    const data = await response.json();
                    
                    if (data.success && window.initializeImageFlipbook) {
                      window.initializeImageFlipbook({
                        imageUrls: data.pages.map(p => p.imageUrl),
                        titles: data.pages.map(p => p.title)
                      });
                    }
                  } catch (error) {
                    console.error('Error loading PDF:', error);
                  }
                  
                } else {
                  // Handle images
                  const imageUrls = [];
                  for (let i = 0; i < files.length; i++) {
                    const url = URL.createObjectURL(files[i]);
                    imageUrls.push(url);
                  }
                  
                  if (window.initializeImageFlipbook) {
                    window.initializeImageFlipbook({
                      imageUrls: imageUrls
                    });
                  }
                }
                
                pdfUploadSection?.classList.add('hidden');
              }
            });
            
            // Load default catalog images from API
            async function loadDefaultCatalog() {
              try {
                const response = await fetch('/api/pdf-images');
                const data = await response.json();
                
                if (data.success) {
                  console.log('Loaded catalog images:', data.totalPages, 'pages');
                  
                  // Initialize flipbook with images
                  if (window.initializeImageFlipbook) {
                    setTimeout(() => {
                      window.initializeImageFlipbook({
                        imageUrls: data.pages.map(p => p.imageUrl),
                        titles: data.pages.map(p => p.title),
                        descriptions: data.pages.map(p => p.description)
                      });
                    }, 1500);
                  }
                }
              } catch (error) {
                console.error('Error loading catalog:', error);
              }
            }
            
            // Load default catalog on page load
            loadDefaultCatalog();
          });
        </script>
        
        <!-- Load image flipbook system -->
        <script src="/static/pdf-image-loader.js"></script>
        <script src="/static/image-flipbook.js"></script>
    </body>
    </html>
  `)
})

export default app