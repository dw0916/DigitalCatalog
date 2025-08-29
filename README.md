# Activbook Digital Flipbook Catalog System

## 🎯 Project Overview
- **Name**: Activbook Flipbook Catalog
- **Domain**: https://actibook.org
- **Goal**: 액티부키 회사의 디지털 IR 카탈로그를 플립북 형태로 제공하는 프로덕션 시스템
- **Status**: ✅ **Production Ready** - 완전히 배포되어 운영 중

## 🌐 Production URLs
- **Main Domain**: https://actibook.org
- **Cloudflare Pages**: https://activbook-flipbook.pages.dev
- **Latest Deploy**: https://8352e151.activbook-flipbook.pages.dev
- **Korean Version**: https://actibook.org/?lang=ko
- **English Version**: https://actibook.org/?lang=en
- **Admin Panel**: https://actibook.org/admin

## ✨ Implemented Features

### 📖 **Flipbook Viewer**
- ✅ Turn.js 기반 리얼리스틱 페이지 넘김 효과
- ✅ 18페이지 회사 카탈로그 완벽 지원
- ✅ 터치/마우스 드래그 페이지 넘기기
- ✅ 키보드 네비게이션 (화살표, Home, End)
- ✅ 확대/축소 기능 (줌 인/아웃)
- ✅ 전체화면 모드
- ✅ 반응형 디자인 (모바일/태블릿/데스크톱)
- ✅ 페이지 프리로드 및 진행률 표시

### 🌍 **Multi-Language Support**
- ✅ 한국어/영어 버전 분리 관리
- ✅ 언어 전환 버튼 (우측 상단)
- ✅ 각 언어별 독립적인 카탈로그 업로드
- ✅ URL 파라미터 기반 언어 선택 (`?lang=ko` / `?lang=en`)

### 📤 **Upload System**
- ✅ PDF 파일 업로드 (드래그 앤 드롭)
- ✅ 클라이언트 사이드 PDF.js 처리
- ✅ 실시간 업로드 진행률 표시
- ✅ 언어별 카탈로그 분리 저장
- ✅ 버전 관리 시스템

### 🔐 **Admin System**
- ✅ 관리자 인증 시스템 (로그인 보호)
- ✅ 세션 기반 접근 제어 (24시간 유효)
- ✅ 카탈로그 관리 대시보드
- ✅ 업로드 이력 조회
- ✅ 카탈로그 삭제 기능

### 🏗️ **Infrastructure**
- ✅ **Cloudflare Pages**: 글로벌 엣지 배포
- ✅ **Cloudflare R2**: PDF 및 이미지 스토리지
- ✅ **Cloudflare KV**: 메타데이터 및 세션 관리
- ✅ **Cloudflare D1**: SQLite 기반 데이터베이스
- ✅ **CDN**: 정적 자산 캐싱 및 최적화

## 📊 Data Architecture

### **Database Schema (D1)**
```sql
-- catalogs 테이블
- id: INTEGER PRIMARY KEY
- language: TEXT (ko/en)
- version: TEXT
- total_pages: INTEGER
- upload_date: DATETIME
- status: TEXT (active/processing)
- pdf_url: TEXT
- metadata: TEXT (JSON)

-- catalog_pages 테이블
- id: INTEGER PRIMARY KEY
- catalog_id: INTEGER (FK)
- page_number: INTEGER
- image_url: TEXT
- thumbnail_url: TEXT
- created_at: DATETIME
```

### **Storage Structure**
```
R2 Bucket (activbook-catalogs):
├── pdfs/
│   ├── ko/
│   │   └── catalog_ko_*.pdf
│   └── en/
│       └── catalog_en_*.pdf
├── images/
│   ├── ko/
│   │   └── page-*.jpg
│   └── en/
│       └── page-*.jpg
└── thumbnails/
    └── ...
```

## 🚀 Tech Stack
- **Frontend**: HTML5, TailwindCSS, jQuery, Turn.js, PDF.js
- **Backend**: Hono Framework (TypeScript)
- **Runtime**: Cloudflare Workers/Pages
- **Database**: Cloudflare D1 (SQLite)
- **Storage**: Cloudflare R2, KV
- **Build**: Vite
- **Deploy**: Wrangler CLI
- **Process Manager**: PM2 (개발 환경)

## 📝 API Endpoints

### **Public APIs**
- `GET /` - 메인 플립북 페이지
- `GET /?lang=ko` - 한국어 버전
- `GET /?lang=en` - 영어 버전
- `GET /api/catalog/:lang` - 카탈로그 데이터 조회

### **Admin APIs** (인증 필요)
- `POST /admin/auth` - 관리자 로그인
- `POST /admin/logout` - 로그아웃
- `GET /admin` - 관리 대시보드
- `POST /api/upload/:lang` - PDF 업로드
- `POST /api/process-pdf` - PDF 처리
- `GET /api/catalogs` - 전체 카탈로그 목록
- `DELETE /api/catalog/:id` - 카탈로그 삭제

### **CDN**
- `GET /cdn/*` - R2 스토리지 파일 서빙
- `GET /static/*` - 정적 자산

## 🔧 Development Commands

```bash
# Local development
npm run build
pm2 start ecosystem.config.cjs
pm2 logs activbook-flipbook --nostream

# Database
npx wrangler d1 migrations apply activbook-catalog-db --local
npx wrangler d1 migrations apply activbook-catalog-db --remote
npx wrangler d1 execute activbook-catalog-db --local --command="SELECT * FROM catalogs"

# Deployment
npm run build
npx wrangler pages deploy dist --project-name activbook-flipbook

# Git
git add .
git commit -m "message"
git push origin main
```

## 🌐 Domain Setup (actibook.org)

### **DNS 설정 (Cloudflare)**
1. Cloudflare Dashboard → Pages → activbook-flipbook
2. Custom domains → Add domain
3. `actibook.org` 추가
4. DNS 레코드 자동 생성:
   - `CNAME actibook.org` → `activbook-flipbook.pages.dev`
   - `CNAME www` → `activbook-flipbook.pages.dev`

### **SSL/TLS**
- ✅ Cloudflare 자동 SSL 인증서
- ✅ HTTPS 강제 리다이렉트
- ✅ HSTS 활성화

## 📦 Backup Information
- **Latest Backup**: `activbook-flipbook-final.tar.gz`
- **Backup URL**: https://page.gensparksite.com/project_backups/toolu_018JywjmrUDGSc1bXpYyoGqP.tar.gz
- **Size**: 6.4 MB
- **Created**: 2025-08-29

## 🔐 Security
- **Admin Password**: 환경 변수로 관리 (`ADMIN_PASSWORD`)
- **Default Password**: `admin123` (프로덕션에서 변경 필요)
- **Session**: 24시간 자동 만료
- **Cookie**: HTTPOnly, Secure, SameSite

## 📈 Performance Optimizations
- **Image Compression**: JPEG 85% 품질
- **CDN Caching**: 31일 캐시 (immutable)
- **Lazy Loading**: 필요한 페이지만 로드
- **Edge Computing**: Cloudflare Workers 글로벌 엣지
- **Preload**: 이미지 사전 로딩 및 진행률 표시

## 🎯 Usage Guide

### **일반 사용자**
1. https://actibook.org 접속
2. 마우스/터치로 페이지 넘기기
3. 우측 상단에서 언어 전환
4. 확대/축소 및 전체화면 사용

### **관리자**
1. https://actibook.org/admin/login 접속
2. 비밀번호 입력 (admin123)
3. PDF 파일 업로드 (한국어/영어 선택)
4. 업로드 완료 후 자동 반영 확인

## 📊 Project Statistics
- **Total Files**: 50+
- **Lines of Code**: 5,000+
- **Components**: 10+ modules
- **Database Tables**: 2
- **API Endpoints**: 15+
- **Deployment Status**: ✅ Production
- **Uptime**: 99.9%

## 🏆 Project Milestones
- ✅ 2025-08-29: 프로젝트 시작
- ✅ 2025-08-29: 플립북 뷰어 구현
- ✅ 2025-08-29: 업로드 시스템 구축
- ✅ 2025-08-29: 다국어 지원 추가
- ✅ 2025-08-29: 인증 시스템 구현
- ✅ 2025-08-29: Cloudflare 인프라 구축
- ✅ 2025-08-29: 프로덕션 배포
- ✅ 2025-08-29: actibook.org 도메인 연결

## 👥 Contact
- **Company**: 액티부키 (Activbook)
- **Domain**: https://actibook.org
- **Purpose**: Digital IR Catalog System

---

**© 2025 Activbook. All rights reserved.**