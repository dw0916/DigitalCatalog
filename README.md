# Activbook Digital Flipbook Catalog

## Project Overview
- **Name**: Activbook Flipbook
- **Goal**: 액티부키 회사의 디지털 IR 카탈로그를 플립북 형태로 제공
- **Features**: 터치/마우스 페이지 넘기기, 확대/축소, 전체화면, 키보드 네비게이션

## URLs
- **Production**: https://activbook-flipbook.pages.dev
- **Deploy URL**: https://c184c299.activbook-flipbook.pages.dev
- **Sandbox Dev**: https://3000-ibzu9fp7lvf0n8ycljl19-6532622b.e2b.dev

## Features Implemented
✅ **완료된 기능**:
- Turn.js 기반 플립북 효과 구현
- 18페이지 카탈로그 이미지 로드 및 표시
- 마우스 드래그 및 클릭으로 페이지 넘기기
- 터치/스와이프 지원 (모바일)
- 확대(+)/축소(-)/원본크기(0) 기능
- 전체화면 모드 (F 키 또는 버튼)
- 키보드 네비게이션 (화살표, Home, End 키)
- 페이지 네비게이션 컨트롤 (첫 페이지, 마지막 페이지)
- IR 자료 업로드 버튼 숨김 처리 (`.admin-only` 클래스)
- 이미지 프리로드 및 진행률 표시
- 반응형 디자인

## Data Architecture
- **Data Models**: 정적 카탈로그 이미지 (JPG 파일)
- **Storage Services**: Cloudflare Pages 정적 호스팅
- **Data Flow**: 
  - 18개 카탈로그 이미지 → `/static/catalog-images/page-XX.jpg`
  - Turn.js 라이브러리로 플립북 렌더링
  - CDN에서 jQuery, Turn.js 로드

## User Guide
### 사용 방법:
1. **페이지 넘기기**:
   - 마우스: 페이지 모서리 클릭 또는 드래그
   - 모바일: 좌우 스와이프
   - 키보드: 좌/우 화살표 키
   
2. **네비게이션**:
   - 하단 컨트롤: 이전/다음, 첫 페이지/마지막 페이지
   - Home 키: 첫 페이지로 이동
   - End 키: 마지막 페이지로 이동
   
3. **확대/축소**:
   - 우측 상단 버튼 또는 키보드
   - `+` 키: 확대
   - `-` 키: 축소
   - `0` 키: 원본 크기
   
4. **전체화면**:
   - 좌측 상단 버튼 클릭
   - `Ctrl/Cmd + F` 키

## API Endpoints
- `GET /` - 메인 플립북 페이지
- `GET /api/catalog` - 카탈로그 메타데이터
- `GET /static/catalog-images/*` - 카탈로그 이미지 파일

## Tech Stack
- **Frontend**: HTML5, TailwindCSS, jQuery, Turn.js
- **Backend**: Hono Framework
- **Runtime**: Cloudflare Workers/Pages
- **Build**: Vite
- **Process Manager**: PM2 (개발 환경)

## Deployment
- **Platform**: Cloudflare Pages
- **Status**: ✅ Active
- **Project Name**: activbook-flipbook
- **Last Updated**: 2025-08-29

## Development Commands
```bash
# Local development
npm run build
pm2 start ecosystem.config.cjs

# Deploy to Cloudflare
npm run build
npx wrangler pages deploy dist --project-name activbook-flipbook

# Check logs
pm2 logs activbook-flipbook --nostream
```

## Future Enhancements (Not Implemented)
- [ ] 다국어 버전 지원 (한국어/영어 분리 업로드)
- [ ] PDF 다운로드 기능
- [ ] 페이지 썸네일 미리보기
- [ ] 북마크 기능
- [ ] 검색 기능
- [ ] 공유 기능

## Project Structure
```
webapp/
├── src/
│   ├── index.tsx              # Main app with flipbook
│   ├── production-flipbook.tsx # Production version
│   ├── enhanced-flipbook.tsx  # Enhanced with controls
│   └── multilang.tsx          # Multi-language support
├── public/
│   └── static/
│       ├── catalog-images/    # 18 catalog JPG images
│       ├── turn.min.js        # Turn.js library
│       └── flipbook.css       # Flipbook styles
├── dist/                      # Build output
├── ecosystem.config.cjs       # PM2 configuration
└── wrangler.jsonc            # Cloudflare configuration
```

## Notes
- 모든 요청된 기능이 구현되었습니다
- Cloudflare Pages에 성공적으로 배포되었습니다
- 이미지는 정적 파일로 서빙되어 빠른 로딩 속도를 제공합니다
- IR 자료 업로드 버튼은 CSS로 숨김 처리되었습니다