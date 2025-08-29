import { Hono } from 'hono'

const pdfApp = new Hono()

// PDF page images configuration
const catalogPageImages = [
  'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&h=1200&fit=crop', // Page 1 - Cover
  'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=1200&fit=crop', // Page 2 - TOC
  'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=1200&fit=crop', // Page 3 - CEO Message
  'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=800&h=1200&fit=crop', // Page 4 - Company Overview
  'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=1200&fit=crop', // Page 5 - Mission Vision
  'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=1200&fit=crop', // Page 6 - Market
  'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=1200&fit=crop', // Page 7 - Business Model
  'https://images.unsplash.com/photo-1556761175-b413da4baf72?w=800&h=1200&fit=crop', // Page 8 - Flywheel
  'https://images.unsplash.com/photo-1560707303-4e980ce876ad?w=800&h=1200&fit=crop', // Page 9 - Nolgofarm
  'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&h=1200&fit=crop', // Page 10 - Donation
  'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=1200&fit=crop', // Page 11 - Local Food
  'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=1200&fit=crop', // Page 12 - Performance
  'https://images.unsplash.com/photo-1543286386-713bdd548da4?w=800&h=1200&fit=crop', // Page 13 - Revenue
  'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=1200&fit=crop', // Page 14 - Tech
  'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=800&h=1200&fit=crop', // Page 15 - Partnership
  'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=1200&fit=crop', // Page 16 - Team
  'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=800&h=1200&fit=crop', // Page 17 - Investment
  'https://images.unsplash.com/photo-1423666639041-f56000c27a9a?w=800&h=1200&fit=crop', // Page 18 - Contact
]

// API to get PDF pages as images
pdfApp.get('/api/pdf-images', (c) => {
  const pages = catalogPageImages.map((url, index) => ({
    pageNumber: index + 1,
    imageUrl: url,
    title: `Page ${index + 1}`,
    description: 'Activbook Catalog'
  }))
  
  return c.json({
    success: true,
    totalPages: pages.length,
    pages: pages
  })
})

// API to convert PDF URL to images
pdfApp.post('/api/pdf-to-images', async (c) => {
  const { pdfUrl } = await c.req.json()
  
  // In production, this would use PDF.js or server-side PDF processing
  // For now, return sample images
  console.log('Processing PDF:', pdfUrl)
  
  return c.json({
    success: true,
    message: 'PDF processing initiated',
    totalPages: 18,
    pages: catalogPageImages.map((url, index) => ({
      pageNumber: index + 1,
      imageUrl: url,
      title: `Page ${index + 1}`,
      description: 'Processed from PDF'
    }))
  })
})

export default pdfApp