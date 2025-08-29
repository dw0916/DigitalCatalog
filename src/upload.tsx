import { Hono } from 'hono'
import { cors } from 'hono/cors'

const uploadApp = new Hono()

// Enable CORS
uploadApp.use('/*', cors())

// Upload page with PDF upload interface
uploadApp.get('/upload', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="ko">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>액티부키 | PDF 업로드</title>
        
        <!-- Favicon -->
        <link rel="icon" type="image/svg+xml" href="/static/favicon.svg">
        
        <!-- TailwindCSS -->
        <script src="https://cdn.tailwindcss.com"></script>
        
        <!-- Font Awesome -->
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        
        <!-- PDF.js -->
        <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
        
        <style>
          .drop-zone {
            border: 2px dashed #cbd5e1;
            transition: all 0.3s ease;
          }
          
          .drop-zone.dragover {
            border-color: #3b82f6;
            background-color: #eff6ff;
          }
          
          .progress-bar {
            transition: width 0.3s ease;
          }
        </style>
    </head>
    <body class="bg-gradient-to-br from-slate-50 to-slate-100 min-h-screen">
        <div class="container mx-auto px-4 py-8 max-w-4xl">
            <!-- Header -->
            <div class="text-center mb-8">
                <div class="inline-flex items-center space-x-3 mb-4">
                    <div class="w-12 h-12 bg-gradient-to-br from-blue-600 to-green-600 rounded-lg flex items-center justify-center">
                        <span class="text-white font-bold text-2xl">A</span>
                    </div>
                    <h1 class="text-3xl font-bold text-gray-800">액티부키 IR 자료 업로드</h1>
                </div>
                <p class="text-gray-600">PDF 파일을 업로드하여 디지털 플립북으로 변환하세요</p>
            </div>
            
            <!-- Upload Form -->
            <div class="bg-white rounded-xl shadow-lg p-8">
                <!-- File Drop Zone -->
                <div id="dropZone" class="drop-zone rounded-lg p-12 text-center cursor-pointer mb-6">
                    <i class="fas fa-cloud-upload-alt text-6xl text-gray-400 mb-4"></i>
                    <p class="text-xl font-semibold text-gray-700 mb-2">PDF 파일을 드래그하여 놓으세요</p>
                    <p class="text-gray-500 mb-4">또는 클릭하여 파일을 선택하세요</p>
                    <input type="file" id="fileInput" accept=".pdf" class="hidden">
                    <button id="browseBtn" class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                        <i class="fas fa-folder-open mr-2"></i>파일 선택
                    </button>
                </div>
                
                <!-- File Info (Hidden initially) -->
                <div id="fileInfo" class="hidden mb-6 p-4 bg-gray-50 rounded-lg">
                    <div class="flex items-center justify-between">
                        <div class="flex items-center">
                            <i class="fas fa-file-pdf text-red-600 text-2xl mr-3"></i>
                            <div>
                                <p id="fileName" class="font-semibold text-gray-800"></p>
                                <p id="fileSize" class="text-sm text-gray-500"></p>
                            </div>
                        </div>
                        <button id="removeFile" class="text-red-500 hover:text-red-700">
                            <i class="fas fa-times-circle text-2xl"></i>
                        </button>
                    </div>
                </div>
                
                <!-- Progress Bar (Hidden initially) -->
                <div id="progressSection" class="hidden mb-6">
                    <div class="flex justify-between text-sm text-gray-600 mb-2">
                        <span>업로드 진행중...</span>
                        <span id="progressText">0%</span>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-3">
                        <div id="progressBar" class="progress-bar bg-blue-600 h-3 rounded-full" style="width: 0%"></div>
                    </div>
                </div>
                
                <!-- Status Messages -->
                <div id="statusMessage" class="hidden mb-6 p-4 rounded-lg">
                    <p id="statusText" class="flex items-center"></p>
                </div>
                
                <!-- Action Buttons -->
                <div class="flex justify-between">
                    <button id="uploadBtn" class="hidden px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold">
                        <i class="fas fa-upload mr-2"></i>업로드 시작
                    </button>
                    <button id="viewFlipbook" class="hidden px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold">
                        <i class="fas fa-book-open mr-2"></i>플립북 보기
                    </button>
                </div>
            </div>
            
            <!-- Instructions -->
            <div class="mt-8 bg-blue-50 rounded-lg p-6">
                <h3 class="font-semibold text-blue-900 mb-3">
                    <i class="fas fa-info-circle mr-2"></i>사용 안내
                </h3>
                <ul class="space-y-2 text-blue-800">
                    <li><i class="fas fa-check mr-2 text-blue-600"></i>PDF 파일만 업로드 가능합니다 (최대 50MB)</li>
                    <li><i class="fas fa-check mr-2 text-blue-600"></i>업로드된 파일은 자동으로 이미지로 변환됩니다</li>
                    <li><i class="fas fa-check mr-2 text-blue-600"></i>변환 완료 후 플립북에서 확인할 수 있습니다</li>
                    <li><i class="fas fa-check mr-2 text-blue-600"></i>고품질 이미지로 변환되어 선명하게 표시됩니다</li>
                </ul>
            </div>
        </div>
        
        <!-- PDF Converter Script -->
        <script src="/static/pdf-converter-v2.js"></script>
        
        <script>
        // Global variables
        let selectedFile = null;
        let uploadedPdfId = null;
        
        // DOM elements
        const dropZone = document.getElementById('dropZone');
        const fileInput = document.getElementById('fileInput');
        const browseBtn = document.getElementById('browseBtn');
        const fileInfo = document.getElementById('fileInfo');
        const fileName = document.getElementById('fileName');
        const fileSize = document.getElementById('fileSize');
        const removeFile = document.getElementById('removeFile');
        const uploadBtn = document.getElementById('uploadBtn');
        const viewFlipbook = document.getElementById('viewFlipbook');
        const progressSection = document.getElementById('progressSection');
        const progressBar = document.getElementById('progressBar');
        const progressText = document.getElementById('progressText');
        const statusMessage = document.getElementById('statusMessage');
        const statusText = document.getElementById('statusText');
        
        // File drop zone events
        dropZone.addEventListener('click', () => fileInput.click());
        browseBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            fileInput.click();
        });
        
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('dragover');
        });
        
        dropZone.addEventListener('dragleave', () => {
            dropZone.classList.remove('dragover');
        });
        
        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('dragover');
            
            const files = e.dataTransfer.files;
            if (files.length > 0 && files[0].type === 'application/pdf') {
                handleFileSelect(files[0]);
            } else {
                showStatus('error', '❌ PDF 파일만 업로드 가능합니다');
            }
        });
        
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                handleFileSelect(e.target.files[0]);
            }
        });
        
        removeFile.addEventListener('click', () => {
            selectedFile = null;
            fileInput.value = '';
            fileInfo.classList.add('hidden');
            uploadBtn.classList.add('hidden');
            dropZone.classList.remove('hidden');
        });
        
        uploadBtn.addEventListener('click', uploadFile);
        viewFlipbook.addEventListener('click', () => {
            window.location.href = '/';
        });
        
        // Handle file selection
        function handleFileSelect(file) {
            if (file.type !== 'application/pdf') {
                showStatus('error', '❌ PDF 파일만 업로드 가능합니다');
                return;
            }
            
            if (file.size > 50 * 1024 * 1024) { // 50MB limit
                showStatus('error', '❌ 파일 크기는 50MB 이하여야 합니다');
                return;
            }
            
            selectedFile = file;
            fileName.textContent = file.name;
            fileSize.textContent = formatFileSize(file.size);
            
            dropZone.classList.add('hidden');
            fileInfo.classList.remove('hidden');
            uploadBtn.classList.remove('hidden');
            statusMessage.classList.add('hidden');
        }
        
        // Upload file
        async function uploadFile() {
            if (!selectedFile) return;
            
            uploadBtn.disabled = true;
            uploadBtn.classList.add('opacity-50');
            progressSection.classList.remove('hidden');
            
            try {
                // Generate unique ID for this PDF
                uploadedPdfId = 'pdf_' + Date.now() + '_' + Math.random().toString(36).substring(7);
                
                showStatus('info', '📄 PDF를 이미지로 변환 중...');
                
                // Convert PDF to images using PDF.js with optimized settings
                const images = await PDFConverter.convertToImages(selectedFile, {
                    scale: 1.5,        // Reduced scale for smaller size
                    imageQuality: 0.85, // Slightly reduced quality
                    maxWidth: 1000,    // Max width limit
                    maxHeight: 1400,   // Max height limit
                    onProgress: (progress, current, total) => {
                        updateProgress(progress);
                        statusText.innerHTML = '📄 변환 중... (' + current + '/' + total + ' 페이지)';
                    }
                });
                
                showStatus('info', '💾 이미지 저장 중...');
                
                // Save images
                const savedImages = await PDFConverter.saveImages(images, uploadedPdfId);
                
                // Store in session for immediate viewing
                sessionStorage.setItem('current_pdf_id', uploadedPdfId);
                sessionStorage.setItem('current_pdf_images', JSON.stringify(savedImages));
                
                showStatus('success', '✅ 변환 완료! ' + images.length + '개 페이지가 준비되었습니다');
                
                uploadBtn.classList.add('hidden');
                viewFlipbook.classList.remove('hidden');
                progressSection.classList.add('hidden');
                
            } catch (error) {
                console.error('Conversion error:', error);
                showStatus('error', '❌ 변환 실패: ' + error.message);
                progressSection.classList.add('hidden');
                uploadBtn.disabled = false;
                uploadBtn.classList.remove('opacity-50');
            }
        }
        

        
        // Update progress bar
        function updateProgress(percent) {
            progressBar.style.width = percent + '%';
            progressText.textContent = percent + '%';
        }
        
        // Show status message
        function showStatus(type, message) {
            statusMessage.classList.remove('hidden', 'bg-green-100', 'bg-red-100', 'bg-blue-100', 'text-green-800', 'text-red-800', 'text-blue-800');
            
            if (type === 'success') {
                statusMessage.classList.add('bg-green-100');
                statusText.classList.add('text-green-800');
            } else if (type === 'info') {
                statusMessage.classList.add('bg-blue-100');
                statusText.classList.add('text-blue-800');
            } else {
                statusMessage.classList.add('bg-red-100');
                statusText.classList.add('text-red-800');
            }
            
            statusText.innerHTML = message;
        }
        
        // Format file size
        function formatFileSize(bytes) {
            if (bytes === 0) return '0 Bytes';
            const k = 1024;
            const sizes = ['Bytes', 'KB', 'MB', 'GB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
        }
        </script>
    </body>
    </html>
  `)
})

// Handle PDF upload
uploadApp.post('/api/upload-pdf', async (c) => {
  try {
    const body = await c.req.parseBody()
    const file = body['pdf'] as File
    
    if (!file || file.type !== 'application/pdf') {
      return c.json({ error: 'Invalid file type' }, 400)
    }
    
    // Generate unique ID for this upload
    const uploadId = `pdf_${Date.now()}_${Math.random().toString(36).substring(7)}`
    
    // In a real implementation, we would save the file to storage
    // For now, we'll simulate saving
    console.log(`Received PDF: ${file.name}, Size: ${file.size}, ID: ${uploadId}`)
    
    // Store file metadata (in production, this would be saved to a database)
    const metadata = {
      id: uploadId,
      name: file.name,
      size: file.size,
      uploadedAt: new Date().toISOString()
    }
    
    return c.json({
      success: true,
      id: uploadId,
      message: 'PDF uploaded successfully',
      metadata
    })
    
  } catch (error) {
    console.error('Upload error:', error)
    return c.json({ error: 'Upload failed' }, 500)
  }
})

// Handle PDF to image conversion
uploadApp.post('/api/convert-pdf/:id', async (c) => {
  const pdfId = c.req.param('id')
  
  try {
    // In a real implementation, we would:
    // 1. Retrieve the PDF from storage
    // 2. Use a library like pdf.js or ImageMagick to convert to images
    // 3. Save the images and return their URLs
    
    // For now, simulate conversion
    console.log(`Converting PDF ${pdfId} to images...`)
    
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Return mock result
    return c.json({
      success: true,
      pdfId,
      pageCount: 18,
      message: 'PDF converted successfully',
      images: Array.from({ length: 18 }, (_, i) => ({
        pageNumber: i + 1,
        url: `/static/catalog-images/page-${String(i + 1).padStart(2, '0')}.jpg`
      }))
    })
    
  } catch (error) {
    console.error('Conversion error:', error)
    return c.json({ error: 'Conversion failed' }, 500)
  }
})

export default uploadApp