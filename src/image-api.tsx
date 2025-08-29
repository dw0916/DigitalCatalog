import { Hono } from 'hono'

const imageApiApp = new Hono()

// Serve catalog images through API endpoint
imageApiApp.get('/api/images/:filename', async (c) => {
  const filename = c.req.param('filename')
  
  // Security check - only allow specific image files
  if (!filename.match(/^page-\d{2}\.jpg$/)) {
    return c.text('Invalid filename', 400)
  }
  
  try {
    // In production, these would be served from R2 or KV storage
    // For now, redirect to static file
    return c.redirect(`/static/catalog-images/${filename}`)
  } catch (error) {
    return c.text('Image not found', 404)
  }
})

// Get all catalog images for a language
imageApiApp.get('/api/catalog-images/:lang', (c) => {
  const lang = c.req.param('lang') || 'ko'
  
  const images = {
    ko: Array.from({ length: 18 }, (_, i) => {
      const num = String(i + 1).padStart(2, '0')
      return {
        id: i + 1,
        url: `/static/catalog-images/page-${num}.jpg`,
        apiUrl: `/api/images/page-${num}.jpg`,
        thumbnail: `/static/catalog-images/page-${num}.jpg`,
        title: `Page ${i + 1}`
      }
    }),
    en: [] // English version not yet available
  }
  
  return c.json({
    language: lang,
    total: images[lang as keyof typeof images].length,
    images: images[lang as keyof typeof images]
  })
})

export default imageApiApp