import { Hono } from 'hono'

const uploadUI = new Hono()

uploadUI.get('/admin', (c) => {
  return c.html(`<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>액티부키 | 카탈로그 관리</title>
    
    <!-- TailwindCSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    
    <!-- Font Awesome -->
    <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
    
    <!-- jQuery -->
    <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
    
    <!-- PDF.js for client-side PDF processing -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
    <script src="/static/pdf-processor.js"></script>
    
    <style>
        .drop-zone {
            border: 3px dashed #cbd5e1;
            transition: all 0.3s ease;
            min-height: 250px;
        }
        
        .drop-zone.dragover {
            border-color: #3b82f6;
            background: linear-gradient(to bottom, #eff6ff, #dbeafe);
            transform: scale(1.02);
        }
        
        .progress-bar {
            transition: width 0.5s ease;
        }
        
        @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
        }
        
        .pulse {
            animation: pulse 2s infinite;
        }
    </style>
</head>
<body class="bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 min-h-screen">
    <div class="container mx-auto px-4 py-8 max-w-7xl">
        <!-- Header -->
        <div class="bg-white rounded-2xl shadow-xl p-6 mb-8">
            <div class="flex items-center justify-between">
                <div class="flex items-center space-x-4">
                    <div class="w-14 h-14 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                        <i class="fas fa-cloud-upload-alt text-white text-2xl"></i>
                    </div>
                    <div>
                        <h1 class="text-3xl font-bold text-gray-800">카탈로그 관리 시스템</h1>
                        <p class="text-gray-500">Activbook Digital Catalog Management</p>
                    </div>
                </div>
                <div class="flex space-x-3">
                    <button onclick="initDatabase()" class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                        <i class="fas fa-database mr-2"></i>DB 초기화
                    </button>
                    <a href="/" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                        <i class="fas fa-book-open mr-2"></i>플립북 보기
                    </a>
                </div>
            </div>
        </div>

        <!-- Upload Cards -->
        <div class="grid lg:grid-cols-2 gap-8 mb-8">
            <!-- Korean Version -->
            <div class="bg-white rounded-2xl shadow-xl overflow-hidden">
                <div class="bg-gradient-to-r from-blue-600 to-blue-800 p-4">
                    <h2 class="text-xl font-bold text-white">
                        <i class="fas fa-flag mr-2"></i>한국어 카탈로그
                    </h2>
                </div>
                <div class="p-6">
                    <div class="drop-zone rounded-xl p-8 text-center cursor-pointer" id="ko-dropzone">
                        <i class="fas fa-file-pdf text-5xl text-blue-500 mb-4"></i>
                        <h3 class="text-lg font-semibold text-gray-700 mb-2">PDF 파일 업로드</h3>
                        <p class="text-gray-500 mb-4">드래그 앤 드롭 또는 클릭하여 선택</p>
                        <input type="file" id="ko-file" class="hidden" accept="application/pdf">
                        <button class="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                            <i class="fas fa-upload mr-2"></i>파일 선택
                        </button>
                    </div>
                    
                    <div id="ko-progress" class="hidden mt-6">
                        <div class="flex justify-between mb-2">
                            <span class="text-sm text-gray-600">업로드 중...</span>
                            <span class="text-sm font-bold text-blue-600" id="ko-percent">0%</span>
                        </div>
                        <div class="w-full bg-gray-200 rounded-full h-3">
                            <div class="progress-bar bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full" id="ko-bar" style="width: 0%"></div>
                        </div>
                    </div>
                    
                    <div id="ko-status" class="mt-4"></div>
                </div>
            </div>

            <!-- English Version -->
            <div class="bg-white rounded-2xl shadow-xl overflow-hidden">
                <div class="bg-gradient-to-r from-purple-600 to-purple-800 p-4">
                    <h2 class="text-xl font-bold text-white">
                        <i class="fas fa-flag-usa mr-2"></i>English Catalog
                    </h2>
                </div>
                <div class="p-6">
                    <div class="drop-zone rounded-xl p-8 text-center cursor-pointer" id="en-dropzone">
                        <i class="fas fa-file-pdf text-5xl text-purple-500 mb-4"></i>
                        <h3 class="text-lg font-semibold text-gray-700 mb-2">Upload PDF File</h3>
                        <p class="text-gray-500 mb-4">Drag & drop or click to select</p>
                        <input type="file" id="en-file" class="hidden" accept="application/pdf">
                        <button class="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                            <i class="fas fa-upload mr-2"></i>Select File
                        </button>
                    </div>
                    
                    <div id="en-progress" class="hidden mt-6">
                        <div class="flex justify-between mb-2">
                            <span class="text-sm text-gray-600">Uploading...</span>
                            <span class="text-sm font-bold text-purple-600" id="en-percent">0%</span>
                        </div>
                        <div class="w-full bg-gray-200 rounded-full h-3">
                            <div class="progress-bar bg-gradient-to-r from-purple-500 to-purple-600 h-3 rounded-full" id="en-bar" style="width: 0%"></div>
                        </div>
                    </div>
                    
                    <div id="en-status" class="mt-4"></div>
                </div>
            </div>
        </div>

        <!-- Catalog List -->
        <div class="bg-white rounded-2xl shadow-xl p-6">
            <div class="flex items-center justify-between mb-6">
                <h2 class="text-2xl font-bold text-gray-800">
                    <i class="fas fa-list mr-2"></i>업로드된 카탈로그
                </h2>
                <button onclick="loadCatalogs()" class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                    <i class="fas fa-sync-alt mr-2"></i>새로고침
                </button>
            </div>
            
            <div id="catalog-list" class="space-y-3">
                <div class="text-center py-8 text-gray-500">
                    <i class="fas fa-spinner fa-spin text-3xl mb-3"></i>
                    <p>카탈로그 목록을 불러오는 중...</p>
                </div>
            </div>
        </div>
    </div>

    <!-- Toast Notification Container -->
    <div id="toast-container" class="fixed top-4 right-4 z-50 space-y-2"></div>

    <script>
        // Initialize database
        async function initDatabase() {
            try {
                const response = await fetch('/api/init-db', { method: 'POST' });
                const data = await response.json();
                
                if (data.success) {
                    showToast('데이터베이스가 초기화되었습니다', 'success');
                    loadCatalogs();
                } else {
                    showToast('초기화 실패: ' + data.error, 'error');
                }
            } catch (error) {
                showToast('오류 발생: ' + error.message, 'error');
            }
        }

        // Setup upload zones
        function setupUploadZone(lang) {
            const dropzone = document.getElementById(lang + '-dropzone');
            const fileInput = document.getElementById(lang + '-file');
            const progressDiv = document.getElementById(lang + '-progress');
            const progressBar = document.getElementById(lang + '-bar');
            const percentText = document.getElementById(lang + '-percent');
            const statusDiv = document.getElementById(lang + '-status');

            // Click to upload
            dropzone.addEventListener('click', () => fileInput.click());

            // File selection
            fileInput.addEventListener('change', (e) => {
                if (e.target.files.length > 0) {
                    uploadFile(e.target.files[0], lang);
                }
            });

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
                    uploadFile(files[0], lang);
                } else {
                    showToast('PDF 파일만 업로드 가능합니다', 'error');
                }
            });
        }

        // Upload file with client-side PDF processing
        async function uploadFile(file, lang) {
            const progressDiv = document.getElementById(lang + '-progress');
            const progressBar = document.getElementById(lang + '-bar');
            const percentText = document.getElementById(lang + '-percent');
            const statusDiv = document.getElementById(lang + '-status');

            // Show progress
            progressDiv.classList.remove('hidden');
            statusDiv.innerHTML = '<div class="p-3 bg-blue-100 text-blue-700 rounded-lg"><i class="fas fa-spinner fa-spin mr-2"></i>PDF 처리 중...</div>';

            try {
                // First upload the PDF
                const formData = new FormData();
                formData.append('pdf', file);

                progressBar.style.width = '20%';
                percentText.textContent = '20%';

                const response = await fetch('/api/upload/' + lang, {
                    method: 'POST',
                    body: formData
                });

                const data = await response.json();

                if (data.success) {
                    progressBar.style.width = '50%';
                    percentText.textContent = '50%';
                    
                    // If we have PDF.js, process the PDF client-side
                    if (window.PDFProcessor) {
                        statusDiv.innerHTML = '<div class="p-3 bg-blue-100 text-blue-700 rounded-lg"><i class="fas fa-spinner fa-spin mr-2"></i>이미지 변환 중...</div>';
                        
                        try {
                            const processor = new PDFProcessor();
                            await processor.processPDF(file, lang, (progress) => {
                                const percent = 50 + Math.round(progress.percent * 0.5);
                                progressBar.style.width = percent + '%';
                                percentText.textContent = percent + '%';
                            });
                        } catch (e) {
                            console.error('PDF processing error:', e);
                        }
                    }
                    
                    progressBar.style.width = '100%';
                    percentText.textContent = '100%';
                    
                    showToast(lang === 'ko' ? '한국어 카탈로그가 업로드되었습니다!' : 'English catalog uploaded!', 'success');
                    statusDiv.innerHTML = '<div class="p-3 bg-green-100 text-green-700 rounded-lg"><i class="fas fa-check-circle mr-2"></i>업로드 완료! 잠시 후 플립북에서 확인하세요.</div>';
                    loadCatalogs();
                    
                    // Reset after 5 seconds
                    setTimeout(() => {
                        progressDiv.classList.add('hidden');
                        statusDiv.innerHTML = '';
                        progressBar.style.width = '0%';
                        percentText.textContent = '0%';
                    }, 5000);
                } else {
                    throw new Error(data.error || '업로드 실패');
                }
            } catch (error) {
                progressDiv.classList.add('hidden');
                statusDiv.innerHTML = '<div class="p-3 bg-red-100 text-red-700 rounded-lg"><i class="fas fa-exclamation-circle mr-2"></i>' + error.message + '</div>';
                showToast('업로드 실패: ' + error.message, 'error');
            }
        }

        // Load catalog list
        async function loadCatalogs() {
            const listDiv = document.getElementById('catalog-list');
            
            try {
                const response = await fetch('/api/catalogs');
                const data = await response.json();

                if (data.success && data.catalogs.length > 0) {
                    listDiv.innerHTML = data.catalogs.map(catalog => 
                        '<div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">' +
                            '<div class="flex items-center space-x-4">' +
                                '<div class="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center text-white">' +
                                    '<i class="fas fa-book"></i>' +
                                '</div>' +
                                '<div>' +
                                    '<h3 class="font-semibold text-gray-800">' +
                                        (catalog.language === 'ko' ? '한국어' : 'English') + ' - ' + catalog.version +
                                    '</h3>' +
                                    '<p class="text-sm text-gray-500">' +
                                        catalog.total_pages + ' 페이지 • ' + new Date(catalog.upload_date).toLocaleDateString() +
                                    '</p>' +
                                '</div>' +
                            '</div>' +
                            '<div class="flex space-x-2">' +
                                '<button onclick="viewCatalog(\\'' + catalog.language + '\\')" class="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200">' +
                                    '<i class="fas fa-eye"></i>' +
                                '</button>' +
                                '<button onclick="deleteCatalog(' + catalog.id + ')" class="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200">' +
                                    '<i class="fas fa-trash"></i>' +
                                '</button>' +
                            '</div>' +
                        '</div>'
                    ).join('');
                } else {
                    listDiv.innerHTML = '<div class="text-center py-8 text-gray-500"><i class="fas fa-inbox text-3xl mb-3"></i><p>업로드된 카탈로그가 없습니다</p></div>';
                }
            } catch (error) {
                listDiv.innerHTML = '<div class="text-center py-8 text-red-500"><i class="fas fa-exclamation-triangle text-3xl mb-3"></i><p>목록을 불러올 수 없습니다</p></div>';
            }
        }

        // View catalog
        function viewCatalog(lang) {
            window.open('/?lang=' + lang, '_blank');
        }

        // Delete catalog
        async function deleteCatalog(id) {
            if (!confirm('이 카탈로그를 삭제하시겠습니까?')) return;

            try {
                const response = await fetch('/api/catalog/' + id, { method: 'DELETE' });
                const data = await response.json();

                if (data.success) {
                    showToast('카탈로그가 삭제되었습니다', 'success');
                    loadCatalogs();
                } else {
                    throw new Error(data.error || '삭제 실패');
                }
            } catch (error) {
                showToast('삭제 실패: ' + error.message, 'error');
            }
        }

        // Show toast notification
        function showToast(message, type) {
            const toast = document.createElement('div');
            toast.className = 'px-6 py-3 rounded-lg shadow-lg text-white transform transition-all duration-300 translate-x-full';
            
            if (type === 'success') {
                toast.className += ' bg-green-500';
                toast.innerHTML = '<i class="fas fa-check-circle mr-2"></i>' + message;
            } else {
                toast.className += ' bg-red-500';
                toast.innerHTML = '<i class="fas fa-exclamation-circle mr-2"></i>' + message;
            }

            document.getElementById('toast-container').appendChild(toast);
            
            setTimeout(() => {
                toast.classList.remove('translate-x-full');
            }, 100);

            setTimeout(() => {
                toast.classList.add('translate-x-full');
                setTimeout(() => toast.remove(), 300);
            }, 3000);
        }

        // Initialize
        setupUploadZone('ko');
        setupUploadZone('en');
        loadCatalogs();
    </script>
</body>
</html>`)
})

export default uploadUI