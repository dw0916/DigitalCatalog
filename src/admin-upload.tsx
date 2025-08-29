import { Hono } from 'hono'
import { cors } from 'hono/cors'

const adminUploadApp = new Hono()

// Enable CORS
adminUploadApp.use('/*', cors())

// Admin upload page with multi-language support
adminUploadApp.get('/admin/upload', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="ko">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>액티부키 | 관리자 업로드</title>
        
        <!-- TailwindCSS -->
        <script src="https://cdn.tailwindcss.com"></script>
        
        <!-- Font Awesome -->
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        
        <!-- jQuery -->
        <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
        
        <style>
            .drop-zone {
                border: 3px dashed #cbd5e1;
                transition: all 0.3s ease;
                min-height: 200px;
            }
            
            .drop-zone.dragover {
                border-color: #3b82f6;
                background: linear-gradient(to bottom, #eff6ff, #dbeafe);
                transform: scale(1.02);
            }
            
            .upload-card {
                transition: all 0.3s ease;
            }
            
            .upload-card:hover {
                transform: translateY(-4px);
                box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
            }
            
            .lang-tab {
                transition: all 0.3s ease;
            }
            
            .lang-tab.active {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
            }
        </style>
    </head>
    <body class="bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 min-h-screen">
        <div class="container mx-auto px-4 py-8 max-w-6xl">
            <!-- Header -->
            <div class="bg-white rounded-2xl shadow-xl p-6 mb-8">
                <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-4">
                        <div class="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                            <i class="fas fa-cloud-upload-alt text-white text-xl"></i>
                        </div>
                        <div>
                            <h1 class="text-2xl font-bold text-gray-800">액티부키 카탈로그 관리</h1>
                            <p class="text-sm text-gray-500">디지털 카탈로그 업로드 및 관리</p>
                        </div>
                    </div>
                    <a href="/" class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                        <i class="fas fa-arrow-left mr-2"></i>플립북으로 돌아가기
                    </a>
                </div>
            </div>

            <!-- Language Tabs -->
            <div class="bg-white rounded-xl shadow-lg mb-6 p-2">
                <div class="flex space-x-2">
                    <button class="lang-tab active flex-1 px-6 py-3 rounded-lg font-medium" data-lang="ko">
                        <i class="fas fa-flag mr-2"></i>한국어 버전
                    </button>
                    <button class="lang-tab flex-1 px-6 py-3 rounded-lg font-medium bg-gray-100 text-gray-700" data-lang="en">
                        <i class="fas fa-flag-usa mr-2"></i>English Version
                    </button>
                </div>
            </div>

            <!-- Upload Sections -->
            <div class="grid md:grid-cols-2 gap-6">
                <!-- Korean Version Upload -->
                <div id="ko-section" class="upload-section">
                    <div class="upload-card bg-white rounded-2xl shadow-lg p-6">
                        <div class="flex items-center justify-between mb-4">
                            <h2 class="text-xl font-bold text-gray-800">
                                <i class="fas fa-file-pdf text-blue-600 mr-2"></i>
                                한국어 카탈로그
                            </h2>
                            <span class="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                                <i class="fas fa-check-circle mr-1"></i>18 페이지 업로드됨
                            </span>
                        </div>
                        
                        <div class="drop-zone rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer" id="ko-dropzone">
                            <i class="fas fa-cloud-upload-alt text-4xl text-gray-400 mb-3"></i>
                            <p class="text-gray-600 font-medium mb-1">PDF 파일을 드래그하거나 클릭하여 업로드</p>
                            <p class="text-sm text-gray-400">최대 50MB까지 지원</p>
                            <input type="file" id="ko-file-input" class="hidden" accept="application/pdf">
                        </div>
                        
                        <div id="ko-progress" class="hidden mt-4">
                            <div class="flex items-center justify-between mb-2">
                                <span class="text-sm text-gray-600">업로드 진행중...</span>
                                <span class="text-sm font-medium text-blue-600" id="ko-progress-text">0%</span>
                            </div>
                            <div class="w-full bg-gray-200 rounded-full h-2">
                                <div class="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full" id="ko-progress-bar" style="width: 0%"></div>
                            </div>
                        </div>
                        
                        <div id="ko-preview" class="mt-4 hidden">
                            <h3 class="font-semibold text-gray-700 mb-3">미리보기</h3>
                            <div class="grid grid-cols-3 gap-2" id="ko-preview-grid">
                                <!-- Preview images will be added here -->
                            </div>
                        </div>
                    </div>
                </div>

                <!-- English Version Upload -->
                <div id="en-section" class="upload-section">
                    <div class="upload-card bg-white rounded-2xl shadow-lg p-6">
                        <div class="flex items-center justify-between mb-4">
                            <h2 class="text-xl font-bold text-gray-800">
                                <i class="fas fa-file-pdf text-purple-600 mr-2"></i>
                                English Catalog
                            </h2>
                            <span class="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">
                                <i class="fas fa-exclamation-circle mr-1"></i>Not uploaded
                            </span>
                        </div>
                        
                        <div class="drop-zone rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer" id="en-dropzone">
                            <i class="fas fa-cloud-upload-alt text-4xl text-gray-400 mb-3"></i>
                            <p class="text-gray-600 font-medium mb-1">Drag PDF or click to upload</p>
                            <p class="text-sm text-gray-400">Maximum 50MB supported</p>
                            <input type="file" id="en-file-input" class="hidden" accept="application/pdf">
                        </div>
                        
                        <div id="en-progress" class="hidden mt-4">
                            <div class="flex items-center justify-between mb-2">
                                <span class="text-sm text-gray-600">Uploading...</span>
                                <span class="text-sm font-medium text-purple-600" id="en-progress-text">0%</span>
                            </div>
                            <div class="w-full bg-gray-200 rounded-full h-2">
                                <div class="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full" id="en-progress-bar" style="width: 0%"></div>
                            </div>
                        </div>
                        
                        <div id="en-preview" class="mt-4 hidden">
                            <h3 class="font-semibold text-gray-700 mb-3">Preview</h3>
                            <div class="grid grid-cols-3 gap-2" id="en-preview-grid">
                                <!-- Preview images will be added here -->
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Status Dashboard -->
            <div class="bg-white rounded-2xl shadow-lg p-6 mt-8">
                <h2 class="text-xl font-bold text-gray-800 mb-4">
                    <i class="fas fa-chart-line mr-2"></i>카탈로그 상태
                </h2>
                <div class="grid md:grid-cols-3 gap-4">
                    <div class="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-4">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-sm text-blue-600 font-medium">한국어 버전</p>
                                <p class="text-2xl font-bold text-blue-800">18 페이지</p>
                            </div>
                            <i class="fas fa-book text-3xl text-blue-500"></i>
                        </div>
                    </div>
                    <div class="bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl p-4">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-sm text-purple-600 font-medium">영어 버전</p>
                                <p class="text-2xl font-bold text-purple-800">0 페이지</p>
                            </div>
                            <i class="fas fa-book text-3xl text-purple-500"></i>
                        </div>
                    </div>
                    <div class="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-4">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-sm text-green-600 font-medium">총 용량</p>
                                <p class="text-2xl font-bold text-green-800">2.8 MB</p>
                            </div>
                            <i class="fas fa-database text-3xl text-green-500"></i>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <script>
            // Language tab switching
            $('.lang-tab').click(function() {
                $('.lang-tab').removeClass('active').addClass('bg-gray-100 text-gray-700');
                $(this).removeClass('bg-gray-100 text-gray-700').addClass('active');
            });

            // File upload handlers
            function setupUploadZone(lang) {
                const dropzone = document.getElementById(lang + '-dropzone');
                const fileInput = document.getElementById(lang + '-file-input');
                const progressDiv = document.getElementById(lang + '-progress');
                const progressBar = document.getElementById(lang + '-progress-bar');
                const progressText = document.getElementById(lang + '-progress-text');
                const previewDiv = document.getElementById(lang + '-preview');
                const previewGrid = document.getElementById(lang + '-preview-grid');

                // Click to upload
                dropzone.addEventListener('click', () => fileInput.click());

                // Drag and drop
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

                // File input change
                fileInput.addEventListener('change', (e) => {
                    if (e.target.files.length > 0) {
                        handleFileUpload(e.target.files[0], lang);
                    }
                });
            }

            function handleFileUpload(file, lang) {
                const progressDiv = document.getElementById(lang + '-progress');
                const progressBar = document.getElementById(lang + '-progress-bar');
                const progressText = document.getElementById(lang + '-progress-text');
                const previewDiv = document.getElementById(lang + '-preview');
                const previewGrid = document.getElementById(lang + '-preview-grid');

                // Show progress
                progressDiv.classList.remove('hidden');
                
                // Simulate upload progress
                let progress = 0;
                const interval = setInterval(() => {
                    progress += 10;
                    progressBar.style.width = progress + '%';
                    progressText.textContent = progress + '%';
                    
                    if (progress >= 100) {
                        clearInterval(interval);
                        
                        // Show success message
                        setTimeout(() => {
                            progressDiv.classList.add('hidden');
                            previewDiv.classList.remove('hidden');
                            
                            // Add preview images (simulated)
                            previewGrid.innerHTML = '';
                            for (let i = 1; i <= 6; i++) {
                                const img = document.createElement('div');
                                img.className = 'aspect-square bg-gray-200 rounded-lg flex items-center justify-center';
                                img.innerHTML = '<i class="fas fa-file-pdf text-gray-400 text-2xl"></i>';
                                previewGrid.appendChild(img);
                            }
                            
                            // Show success notification
                            showNotification(lang === 'ko' ? '한국어 카탈로그가 업로드되었습니다!' : 'English catalog uploaded!', 'success');
                        }, 500);
                    }
                }, 200);
            }

            function showNotification(message, type) {
                const notification = document.createElement('div');
                notification.className = 'fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 animate-pulse';
                
                if (type === 'success') {
                    notification.className += ' bg-green-500 text-white';
                    notification.innerHTML = '<i class="fas fa-check-circle mr-2"></i>' + message;
                } else {
                    notification.className += ' bg-red-500 text-white';
                    notification.innerHTML = '<i class="fas fa-exclamation-circle mr-2"></i>' + message;
                }
                
                document.body.appendChild(notification);
                
                setTimeout(() => {
                    notification.remove();
                }, 3000);
            }

            // Initialize upload zones
            setupUploadZone('ko');
            setupUploadZone('en');
        </script>
    </body>
    </html>
  `)
})

export default adminUploadApp