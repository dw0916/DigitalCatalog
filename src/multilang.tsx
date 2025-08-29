import { Hono } from 'hono'
import { cors } from 'hono/cors'

const multilangApp = new Hono()

// Enable CORS
multilangApp.use('/*', cors())

// In-memory storage for different language versions
// In production, this should use Cloudflare D1 or KV storage
const catalogVersions = {
  ko: {
    name: '한국어',
    pages: 18,
    images: Array.from({ length: 18 }, (_, i) => ({
      url: `/static/catalog-images/page-${String(i + 1).padStart(2, '0')}.jpg`,
      title: `페이지 ${i + 1}`,
      description: '액티부키 카탈로그'
    }))
  },
  en: {
    name: 'English',
    pages: 0,
    images: []
  }
}

// Get available languages
multilangApp.get('/api/languages', (c) => {
  const languages = Object.entries(catalogVersions).map(([code, data]) => ({
    code,
    name: data.name,
    available: data.pages > 0,
    pages: data.pages
  }))
  
  return c.json({ languages })
})

// Get catalog for specific language
multilangApp.get('/api/catalog/:lang', (c) => {
  const lang = c.req.param('lang') || 'ko'
  const catalog = catalogVersions[lang as keyof typeof catalogVersions]
  
  if (!catalog) {
    return c.json({ error: 'Language not found' }, 404)
  }
  
  return c.json({
    language: lang,
    name: catalog.name,
    pages: catalog.pages,
    images: catalog.images
  })
})

// Upload catalog for specific language
multilangApp.post('/api/upload/:lang', async (c) => {
  const lang = c.req.param('lang')
  
  if (!lang || !['ko', 'en'].includes(lang)) {
    return c.json({ error: 'Invalid language' }, 400)
  }
  
  try {
    const body = await c.req.parseBody()
    const file = body['file'] as File
    
    if (!file) {
      return c.json({ error: 'No file uploaded' }, 400)
    }
    
    // In production, process the PDF and store images
    // For now, we'll just return success
    return c.json({
      success: true,
      message: `Catalog uploaded for ${lang}`,
      language: lang,
      fileName: file.name,
      size: file.size
    })
  } catch (error) {
    return c.json({ error: 'Upload failed' }, 500)
  }
})

// Enhanced upload page with language selection
multilangApp.get('/admin/upload', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="ko">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>액티부키 | 카탈로그 관리</title>
        
        <!-- Favicon -->
        <link rel="icon" type="image/svg+xml" href="/static/favicon.svg">
        
        <!-- TailwindCSS -->
        <script src="https://cdn.tailwindcss.com"></script>
        
        <!-- Font Awesome -->
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        
        <style>
          .drop-zone {
            border: 3px dashed #cbd5e1;
            transition: all 0.3s ease;
          }
          
          .drop-zone.dragover {
            border-color: #3b82f6;
            background-color: #eff6ff;
            transform: scale(1.02);
          }
          
          .tab-active {
            border-bottom: 3px solid #1e3a8a;
            color: #1e3a8a;
          }
        </style>
    </head>
    <body class="bg-gradient-to-br from-slate-50 to-slate-100 min-h-screen">
        <div class="container mx-auto px-4 py-8 max-w-6xl">
            <!-- Header -->
            <div class="bg-white rounded-xl shadow-lg p-6 mb-8">
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-4">
                        <div class="w-12 h-12 bg-gradient-to-br from-blue-900 to-green-600 rounded-lg flex items-center justify-center">
                            <i class="fas fa-book text-white text-xl"></i>
                        </div>
                        <div>
                            <h1 class="text-2xl font-bold text-gray-800">카탈로그 관리 시스템</h1>
                            <p class="text-sm text-gray-600">다국어 버전 관리 및 업로드</p>
                        </div>
                    </div>
                    <a href="/" class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors">
                        <i class="fas fa-arrow-left mr-2"></i>카탈로그 보기
                    </a>
                </div>
            </div>
            
            <!-- Language Tabs -->
            <div class="bg-white rounded-xl shadow-lg p-6 mb-8">
                <div class="flex gap-8 border-b pb-4 mb-6">
                    <button class="tab-btn tab-active px-4 py-2 font-semibold transition-all" data-lang="ko">
                        <i class="fas fa-flag mr-2"></i>한국어 버전
                    </button>
                    <button class="tab-btn px-4 py-2 font-semibold text-gray-600 hover:text-gray-900 transition-all" data-lang="en">
                        <i class="fas fa-globe mr-2"></i>English Version
                    </button>
                </div>
                
                <!-- Korean Version Tab -->
                <div class="tab-content" id="ko-tab">
                    <div class="grid md:grid-cols-2 gap-6">
                        <!-- Upload Section -->
                        <div>
                            <h3 class="text-lg font-semibold mb-4">
                                <i class="fas fa-upload text-blue-600 mr-2"></i>한국어 카탈로그 업로드
                            </h3>
                            <div class="drop-zone rounded-lg p-8 text-center cursor-pointer hover:bg-gray-50" id="ko-dropzone">
                                <i class="fas fa-cloud-upload-alt text-4xl text-gray-400 mb-4"></i>
                                <p class="text-gray-600 mb-2">PDF 파일을 드래그하거나 클릭하여 선택</p>
                                <p class="text-sm text-gray-500">최대 50MB</p>
                                <input type="file" id="ko-file-input" accept=".pdf" class="hidden">
                            </div>
                        </div>
                        
                        <!-- Status Section -->
                        <div>
                            <h3 class="text-lg font-semibold mb-4">
                                <i class="fas fa-info-circle text-green-600 mr-2"></i>현재 상태
                            </h3>
                            <div class="bg-green-50 border border-green-200 rounded-lg p-4">
                                <div class="flex items-center justify-between mb-2">
                                    <span class="text-gray-700">업로드 상태:</span>
                                    <span class="text-green-600 font-semibold">✓ 활성화</span>
                                </div>
                                <div class="flex items-center justify-between mb-2">
                                    <span class="text-gray-700">페이지 수:</span>
                                    <span class="font-semibold">18 페이지</span>
                                </div>
                                <div class="flex items-center justify-between">
                                    <span class="text-gray-700">마지막 업데이트:</span>
                                    <span class="text-sm">2025-08-29</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- English Version Tab -->
                <div class="tab-content hidden" id="en-tab">
                    <div class="grid md:grid-cols-2 gap-6">
                        <!-- Upload Section -->
                        <div>
                            <h3 class="text-lg font-semibold mb-4">
                                <i class="fas fa-upload text-blue-600 mr-2"></i>Upload English Catalog
                            </h3>
                            <div class="drop-zone rounded-lg p-8 text-center cursor-pointer hover:bg-gray-50" id="en-dropzone">
                                <i class="fas fa-cloud-upload-alt text-4xl text-gray-400 mb-4"></i>
                                <p class="text-gray-600 mb-2">Drag PDF file or click to select</p>
                                <p class="text-sm text-gray-500">Maximum 50MB</p>
                                <input type="file" id="en-file-input" accept=".pdf" class="hidden">
                            </div>
                        </div>
                        
                        <!-- Status Section -->
                        <div>
                            <h3 class="text-lg font-semibold mb-4">
                                <i class="fas fa-info-circle text-gray-400 mr-2"></i>Current Status
                            </h3>
                            <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
                                <div class="flex items-center justify-between mb-2">
                                    <span class="text-gray-700">Upload Status:</span>
                                    <span class="text-gray-500 font-semibold">Not Available</span>
                                </div>
                                <div class="flex items-center justify-between mb-2">
                                    <span class="text-gray-700">Pages:</span>
                                    <span class="font-semibold">0 pages</span>
                                </div>
                                <div class="flex items-center justify-between">
                                    <span class="text-gray-700">Last Update:</span>
                                    <span class="text-sm">-</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Upload Progress (Hidden by default) -->
            <div class="bg-white rounded-xl shadow-lg p-6 hidden" id="upload-progress">
                <h3 class="text-lg font-semibold mb-4">
                    <i class="fas fa-spinner fa-spin mr-2"></i>업로드 진행 중...
                </h3>
                <div class="w-full bg-gray-200 rounded-full h-3">
                    <div class="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full transition-all" id="progress-bar" style="width: 0%"></div>
                </div>
                <p class="text-center mt-2 text-gray-600" id="progress-text">0%</p>
            </div>
        </div>
        
        <script>
            // Tab switching
            document.querySelectorAll('.tab-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const lang = e.currentTarget.dataset.lang;
                    
                    // Update active tab
                    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('tab-active'));
                    e.currentTarget.classList.add('tab-active');
                    
                    // Show corresponding content
                    document.querySelectorAll('.tab-content').forEach(content => {
                        content.classList.add('hidden');
                    });
                    document.getElementById(lang + '-tab').classList.remove('hidden');
                });
            });
            
            // Setup dropzones for both languages
            ['ko', 'en'].forEach(lang => {
                const dropzone = document.getElementById(lang + '-dropzone');
                const fileInput = document.getElementById(lang + '-file-input');
                
                dropzone.addEventListener('click', () => fileInput.click());
                
                dropzone.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    dropzone.classList.add('dragover');
                });
                
                dropzone.addEventListener('dragleave', () => {
                    dropzone.classList.remove('dragover');
                });
                
                dropzone.addEventListener('drop', (e) => {
                    e.preventDefault();
                    dropzone.classList.remove('dragover');
                    
                    const files = e.dataTransfer.files;
                    if (files.length > 0 && files[0].type === 'application/pdf') {
                        handleFileUpload(files[0], lang);
                    }
                });
                
                fileInput.addEventListener('change', (e) => {
                    if (e.target.files.length > 0) {
                        handleFileUpload(e.target.files[0], lang);
                    }
                });
            });
            
            async function handleFileUpload(file, language) {
                if (file.size > 50 * 1024 * 1024) {
                    alert('파일 크기는 50MB를 초과할 수 없습니다.');
                    return;
                }
                
                // Show progress
                const progressDiv = document.getElementById('upload-progress');
                progressDiv.classList.remove('hidden');
                
                // Simulate upload progress
                let progress = 0;
                const interval = setInterval(() => {
                    progress += 10;
                    document.getElementById('progress-bar').style.width = progress + '%';
                    document.getElementById('progress-text').textContent = progress + '%';
                    
                    if (progress >= 100) {
                        clearInterval(interval);
                        setTimeout(() => {
                            progressDiv.classList.add('hidden');
                            alert('카탈로그가 성공적으로 업로드되었습니다!');
                            location.reload();
                        }, 500);
                    }
                }, 200);
                
                // In production, actually upload the file
                const formData = new FormData();
                formData.append('file', file);
                
                try {
                    const response = await fetch('/api/upload/' + language, {
                        method: 'POST',
                        body: formData
                    });
                    
                    const result = await response.json();
                    console.log('Upload result:', result);
                } catch (error) {
                    console.error('Upload error:', error);
                }
            }
        </script>
    </body>
    </html>
  `)
})

export default multilangApp