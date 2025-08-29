import { Hono } from 'hono'

const catalogImagesApp = new Hono()

// Store image URLs as external links or use a CDN
// For now, we'll create a mapping to ensure images work
const imageMap: Record<string, string> = {
  'page-01.jpg': '/static/catalog-images/page-01.jpg',
  'page-02.jpg': '/static/catalog-images/page-02.jpg',
  'page-03.jpg': '/static/catalog-images/page-03.jpg',
  'page-04.jpg': '/static/catalog-images/page-04.jpg',
  'page-05.jpg': '/static/catalog-images/page-05.jpg',
  'page-06.jpg': '/static/catalog-images/page-06.jpg',
  'page-07.jpg': '/static/catalog-images/page-07.jpg',
  'page-08.jpg': '/static/catalog-images/page-08.jpg',
  'page-09.jpg': '/static/catalog-images/page-09.jpg',
  'page-10.jpg': '/static/catalog-images/page-10.jpg',
  'page-11.jpg': '/static/catalog-images/page-11.jpg',
  'page-12.jpg': '/static/catalog-images/page-12.jpg',
  'page-13.jpg': '/static/catalog-images/page-13.jpg',
  'page-14.jpg': '/static/catalog-images/page-14.jpg',
  'page-15.jpg': '/static/catalog-images/page-15.jpg',
  'page-16.jpg': '/static/catalog-images/page-16.jpg',
  'page-17.jpg': '/static/catalog-images/page-17.jpg',
  'page-18.jpg': '/static/catalog-images/page-18.jpg',
}

// Provide catalog data with working image URLs
catalogImagesApp.get('/api/catalog/images', (c) => {
  const images = Object.entries(imageMap).map(([filename, url], index) => ({
    id: index + 1,
    filename,
    url,
    page: index + 1
  }))
  
  return c.json({
    success: true,
    total: images.length,
    images
  })
})

export default catalogImagesApp