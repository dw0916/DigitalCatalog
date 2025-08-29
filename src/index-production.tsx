import { Hono } from 'hono'
import { cors } from 'hono/cors'
import productionFlipbookApp from './production-flipbook'
import multilangApp from './multilang'

const app = new Hono()

// Enable CORS
app.use('/*', cors())

// Mount production flipbook as main page
app.route('/', productionFlipbookApp)

// Mount multilang support
app.route('/', multilangApp)

// API endpoint
app.get('/api/catalog', (c) => {
  return c.json({
    company: '액티부키',
    companyEn: 'Activbook',
    totalPages: 18,
    description: '농촌과 도시를 잇는 디지털 상생 커머스 플랫폼',
    services: ['놀고팜', '고향사랑기부제', '로컬푸드 유통']
  })
})

export default app