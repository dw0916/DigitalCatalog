import { Hono } from 'hono'
import { getCookie, setCookie } from 'hono/cookie'

type Bindings = {
  CATALOG_KV: KVNamespace
  ADMIN_PASSWORD?: string // Environment variable for admin password
}

const auth = new Hono<{ Bindings: Bindings }>()

// Simple authentication middleware
export const authMiddleware = async (c: any, next: any) => {
  const token = getCookie(c, 'admin_token')
  
  if (!token) {
    return c.redirect('/admin/login')
  }
  
  // Verify token in KV
  const { CATALOG_KV } = c.env
  const validToken = await CATALOG_KV.get(`auth:token:${token}`)
  
  if (!validToken) {
    return c.redirect('/admin/login')
  }
  
  // Token is valid, proceed
  await next()
}

// Login page
auth.get('/admin/login', (c) => {
  return c.html(`<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>관리자 로그인 | 액티부키</title>
    
    <!-- TailwindCSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    
    <!-- Font Awesome -->
    <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
</head>
<body class="bg-gradient-to-br from-blue-50 to-indigo-100 min-h-screen flex items-center justify-center">
    <div class="max-w-md w-full mx-4">
        <div class="bg-white rounded-2xl shadow-xl overflow-hidden">
            <div class="bg-gradient-to-r from-blue-600 to-purple-600 p-6">
                <div class="text-center">
                    <div class="w-20 h-20 bg-white/20 backdrop-blur rounded-full mx-auto mb-4 flex items-center justify-center">
                        <i class="fas fa-lock text-white text-3xl"></i>
                    </div>
                    <h1 class="text-2xl font-bold text-white">관리자 로그인</h1>
                    <p class="text-white/80 text-sm mt-2">카탈로그 관리 시스템</p>
                </div>
            </div>
            
            <form id="loginForm" class="p-8">
                <div class="mb-6">
                    <label class="block text-gray-700 text-sm font-semibold mb-2">
                        <i class="fas fa-key mr-2"></i>비밀번호
                    </label>
                    <input type="password" id="password" name="password" 
                           class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                           placeholder="관리자 비밀번호를 입력하세요" required>
                </div>
                
                <button type="submit" 
                        class="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-3 rounded-lg hover:shadow-lg transform hover:scale-105 transition-all duration-200">
                    <i class="fas fa-sign-in-alt mr-2"></i>로그인
                </button>
                
                <div id="error" class="mt-4 p-3 bg-red-100 text-red-700 rounded-lg hidden">
                    <i class="fas fa-exclamation-circle mr-2"></i>
                    <span id="errorMessage"></span>
                </div>
                
                <div class="mt-6 text-center text-sm text-gray-500">
                    <p>기본 비밀번호: <code class="bg-gray-100 px-2 py-1 rounded">admin123</code></p>
                </div>
            </form>
        </div>
        
        <div class="text-center mt-6">
            <a href="/" class="text-gray-600 hover:text-gray-800 transition-colors">
                <i class="fas fa-arrow-left mr-2"></i>메인으로 돌아가기
            </a>
        </div>
    </div>
    
    <script>
        document.getElementById('loginForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const password = document.getElementById('password').value;
            const errorDiv = document.getElementById('error');
            const errorMessage = document.getElementById('errorMessage');
            
            try {
                const response = await fetch('/admin/auth', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ password })
                });
                
                const data = await response.json();
                
                if (data.success) {
                    window.location.href = '/admin';
                } else {
                    errorDiv.classList.remove('hidden');
                    errorMessage.textContent = data.error || '로그인 실패';
                }
            } catch (error) {
                errorDiv.classList.remove('hidden');
                errorMessage.textContent = '로그인 중 오류가 발생했습니다';
            }
        });
    </script>
</body>
</html>`)
})

// Authentication endpoint
auth.post('/admin/auth', async (c) => {
  const { CATALOG_KV } = c.env
  const { password } = await c.req.json()
  
  // Check password (default: admin123, can be overridden with env variable)
  const correctPassword = c.env.ADMIN_PASSWORD || 'admin123'
  
  if (password !== correctPassword) {
    return c.json({ success: false, error: '비밀번호가 일치하지 않습니다' }, 401)
  }
  
  // Generate token
  const token = crypto.randomUUID()
  
  // Store token in KV (expires in 24 hours)
  await CATALOG_KV.put(
    `auth:token:${token}`,
    JSON.stringify({
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    }),
    { expirationTtl: 86400 } // 24 hours
  )
  
  // Set cookie
  setCookie(c, 'admin_token', token, {
    httpOnly: true,
    secure: true,
    sameSite: 'Lax',
    maxAge: 86400, // 24 hours
    path: '/'
  })
  
  return c.json({ success: true, token })
})

// Logout endpoint
auth.post('/admin/logout', (c) => {
  setCookie(c, 'admin_token', '', {
    httpOnly: true,
    secure: true,
    sameSite: 'Lax',
    maxAge: 0,
    path: '/'
  })
  
  return c.redirect('/admin/login')
})

export default auth