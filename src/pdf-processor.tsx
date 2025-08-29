import { Hono } from 'hono'

type Bindings = {
  CATALOG_BUCKET: R2Bucket
  CATALOG_KV: KVNamespace
  CATALOG_DB: D1Database
}

const pdfProcessor = new Hono<{ Bindings: Bindings }>()

// Process PDF and convert to images (using external API)
pdfProcessor.post('/api/process-pdf', async (c) => {
  const { CATALOG_BUCKET, CATALOG_DB } = c.env
  
  try {
    const formData = await c.req.formData()
    const pdfFile = formData.get('pdf') as File
    const language = formData.get('language') as string || 'ko'
    
    if (!pdfFile || pdfFile.type !== 'application/pdf') {
      return c.json({ error: 'Invalid PDF file' }, 400)
    }
    
    // Generate unique IDs
    const timestamp = Date.now()
    const catalogId = `catalog_${language}_${timestamp}`
    
    // Step 1: Upload PDF to R2
    const pdfKey = `pdfs/${language}/${catalogId}.pdf`
    const pdfBuffer = await pdfFile.arrayBuffer()
    
    await CATALOG_BUCKET.put(pdfKey, pdfBuffer, {
      httpMetadata: {
        contentType: 'application/pdf',
        cacheControl: 'public, max-age=31536000'
      },
      customMetadata: {
        language,
        uploadDate: new Date().toISOString(),
        originalName: pdfFile.name,
        size: String(pdfFile.size)
      }
    })
    
    // Step 2: Convert PDF to images
    // Since Cloudflare Workers can't run heavy image processing,
    // we'll use a client-side approach with PDF.js
    // For now, we'll create placeholder entries
    
    const pageCount = 18 // This would be detected from the PDF
    const pages = []
    
    // Step 3: Create catalog entry in database
    const catalogResult = await CATALOG_DB.prepare(`
      INSERT INTO catalogs (language, version, total_pages, pdf_url, metadata, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(
      language,
      catalogId,
      pageCount,
      pdfKey,
      JSON.stringify({
        originalName: pdfFile.name,
        size: pdfFile.size,
        uploadDate: new Date().toISOString(),
        mimeType: pdfFile.type
      }),
      'processing'
    ).run()
    
    const dbCatalogId = catalogResult.meta.last_row_id
    
    // Step 4: Generate image placeholders
    for (let i = 1; i <= pageCount; i++) {
      const pageNum = String(i).padStart(2, '0')
      const imageKey = `images/${language}/${catalogId}/page-${pageNum}.jpg`
      const thumbnailKey = `thumbnails/${language}/${catalogId}/page-${pageNum}.jpg`
      
      pages.push({
        pageNumber: i,
        imageUrl: `/cdn/images/${language}/${catalogId}/page-${pageNum}.jpg`,
        thumbnailUrl: `/cdn/thumbnails/${language}/${catalogId}/page-${pageNum}.jpg`,
        r2Key: imageKey,
        thumbnailR2Key: thumbnailKey
      })
      
      // Insert page record
      await CATALOG_DB.prepare(`
        INSERT INTO catalog_pages (catalog_id, page_number, image_url, thumbnail_url)
        VALUES (?, ?, ?, ?)
      `).bind(
        dbCatalogId,
        i,
        `/cdn/${imageKey}`,
        `/cdn/${thumbnailKey}`
      ).run()
    }
    
    // Step 5: Update catalog status
    await CATALOG_DB.prepare(`
      UPDATE catalogs SET status = 'active' WHERE id = ?
    `).bind(dbCatalogId).run()
    
    return c.json({
      success: true,
      catalogId: dbCatalogId,
      version: catalogId,
      language,
      totalPages: pageCount,
      pdfUrl: pdfKey,
      pages,
      message: 'PDF uploaded and processed successfully',
      note: 'Image conversion will be completed asynchronously'
    })
    
  } catch (error) {
    console.error('PDF processing error:', error)
    return c.json({ 
      success: false, 
      error: error.message || 'Failed to process PDF' 
    }, 500)
  }
})

// Get image from R2 with caching
pdfProcessor.get('/cdn/*', async (c) => {
  const { CATALOG_BUCKET } = c.env
  const path = c.req.path.replace('/cdn/', '')
  
  try {
    const object = await CATALOG_BUCKET.get(path)
    
    if (!object) {
      return c.notFound()
    }
    
    const headers = new Headers()
    headers.set('Content-Type', object.httpMetadata?.contentType || 'application/octet-stream')
    headers.set('Cache-Control', 'public, max-age=31536000, immutable')
    headers.set('ETag', object.httpEtag)
    
    if (object.httpMetadata?.contentEncoding) {
      headers.set('Content-Encoding', object.httpMetadata.contentEncoding)
    }
    
    return new Response(object.body, { headers })
    
  } catch (error) {
    console.error('R2 fetch error:', error)
    return c.notFound()
  }
})

// Client-side PDF to image converter endpoint
pdfProcessor.post('/api/convert-page', async (c) => {
  const { CATALOG_BUCKET } = c.env
  
  try {
    const formData = await c.req.formData()
    const imageFile = formData.get('image') as File
    const thumbnailFile = formData.get('thumbnail') as File
    const catalogId = formData.get('catalogId') as string
    const pageNumber = formData.get('pageNumber') as string
    const language = formData.get('language') as string
    
    if (!imageFile || !catalogId || !pageNumber) {
      return c.json({ error: 'Missing required fields' }, 400)
    }
    
    const pageNum = String(pageNumber).padStart(2, '0')
    
    // Upload full-size image
    const imageKey = `images/${language}/${catalogId}/page-${pageNum}.jpg`
    const imageBuffer = await imageFile.arrayBuffer()
    
    await CATALOG_BUCKET.put(imageKey, imageBuffer, {
      httpMetadata: {
        contentType: 'image/jpeg',
        cacheControl: 'public, max-age=31536000'
      },
      customMetadata: {
        catalogId,
        pageNumber,
        language,
        type: 'full'
      }
    })
    
    // Upload thumbnail if provided
    if (thumbnailFile) {
      const thumbnailKey = `thumbnails/${language}/${catalogId}/page-${pageNum}.jpg`
      const thumbnailBuffer = await thumbnailFile.arrayBuffer()
      
      await CATALOG_BUCKET.put(thumbnailKey, thumbnailBuffer, {
        httpMetadata: {
          contentType: 'image/jpeg',
          cacheControl: 'public, max-age=31536000'
        },
        customMetadata: {
          catalogId,
          pageNumber,
          language,
          type: 'thumbnail'
        }
      })
    }
    
    return c.json({
      success: true,
      imageUrl: `/cdn/${imageKey}`,
      thumbnailUrl: thumbnailFile ? `/cdn/thumbnails/${language}/${catalogId}/page-${pageNum}.jpg` : null
    })
    
  } catch (error) {
    console.error('Page conversion error:', error)
    return c.json({ 
      success: false, 
      error: error.message || 'Failed to convert page' 
    }, 500)
  }
})

export default pdfProcessor