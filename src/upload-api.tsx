import { Hono } from 'hono'
import { cors } from 'hono/cors'

type Bindings = {
  CATALOG_BUCKET?: R2Bucket
  CATALOG_KV?: KVNamespace
  CATALOG_DB?: D1Database
}

const uploadApi = new Hono<{ Bindings: Bindings }>()

// Enable CORS
uploadApi.use('/*', cors())

// Initialize database tables
uploadApi.post('/api/init-db', async (c) => {
  const { CATALOG_DB } = c.env
  
  // Return demo response if no DB configured
  if (!CATALOG_DB) {
    return c.json({ 
      success: true, 
      message: 'Demo mode - no database configured',
      demo: true 
    })
  }
  
  try {
    // Create catalogs table
    await CATALOG_DB.prepare(`
      CREATE TABLE IF NOT EXISTS catalogs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        language TEXT NOT NULL,
        version TEXT NOT NULL,
        total_pages INTEGER NOT NULL,
        upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        status TEXT DEFAULT 'active',
        metadata TEXT
      )
    `).run()
    
    // Create pages table
    await CATALOG_DB.prepare(`
      CREATE TABLE IF NOT EXISTS catalog_pages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        catalog_id INTEGER NOT NULL,
        page_number INTEGER NOT NULL,
        image_url TEXT NOT NULL,
        thumbnail_url TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (catalog_id) REFERENCES catalogs(id),
        UNIQUE(catalog_id, page_number)
      )
    `).run()
    
    return c.json({ success: true, message: 'Database initialized' })
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Upload PDF and convert to images
uploadApi.post('/api/upload/:lang', async (c) => {
  const lang = c.req.param('lang')
  const { CATALOG_BUCKET, CATALOG_KV, CATALOG_DB } = c.env
  
  // Remove demo mode check - let it try to use the actual storage
  // Even if some storage is not available, we'll handle it gracefully
  
  try {
    // Get the uploaded file
    const formData = await c.req.formData()
    const file = formData.get('pdf') as File
    
    if (!file || file.type !== 'application/pdf') {
      return c.json({ error: 'Invalid PDF file' }, 400)
    }
    
    // Generate unique catalog ID
    const catalogId = `catalog_${lang}_${Date.now()}`
    const timestamp = new Date().toISOString()
    
    // Store PDF in R2 if available
    const pdfKey = `pdfs/${lang}/${catalogId}.pdf`
    const pdfBuffer = await file.arrayBuffer()
    
    if (CATALOG_BUCKET) {
      try {
        await CATALOG_BUCKET.put(pdfKey, pdfBuffer, {
          httpMetadata: {
            contentType: 'application/pdf'
          },
          customMetadata: {
            language: lang,
            uploadDate: timestamp,
            originalName: file.name
          }
        })
      } catch (e) {
        console.error('R2 upload error:', e)
      }
    }
    
    // Since we can't directly convert PDF to images in Workers,
    // we'll simulate this by creating placeholder records
    // In production, you would use an external service for PDF conversion
    
    // Create catalog record in D1 if available
    let dbCatalogId = Date.now() // Fallback ID
    
    if (CATALOG_DB) {
      try {
        const catalogResult = await CATALOG_DB.prepare(`
          INSERT INTO catalogs (language, version, total_pages, metadata, pdf_url, status)
          VALUES (?, ?, ?, ?, ?, ?)
        `).bind(
          lang,
          catalogId,
          18, // Simulated page count
          JSON.stringify({
            originalName: file.name,
            size: file.size,
            uploadDate: timestamp
          }),
          pdfKey,
          'active'
        ).run()
        
        dbCatalogId = catalogResult.meta.last_row_id
      } catch (e) {
        console.error('D1 insert error:', e)
      }
    }
    
    // Create page records - use existing images for now
    if (CATALOG_DB) {
      try {
        for (let i = 1; i <= 18; i++) {
          const pageNum = String(i).padStart(2, '0')
          
          // For now, reference existing images
          // In production, these would be generated from the PDF
          const imageUrl = `/static/catalog-images/page-${pageNum}.jpg`
          
          await CATALOG_DB.prepare(`
            INSERT INTO catalog_pages (catalog_id, page_number, image_url)
            VALUES (?, ?, ?)
          `).bind(dbCatalogId, i, imageUrl).run()
        }
      } catch (e) {
        console.error('Page insert error:', e)
      }
    }
    
    // Store catalog metadata in KV if available
    if (CATALOG_KV) {
      try {
        await CATALOG_KV.put(
          `catalog:${lang}:current`,
          JSON.stringify({
            id: dbCatalogId,
            catalogId,
            language: lang,
            totalPages: 18,
            uploadDate: timestamp,
            pdfUrl: pdfKey,
            status: 'active'
          })
        )
        
        // Invalidate any cached content
        await CATALOG_KV.put(
          `catalog:${lang}:version`,
          timestamp
        )
        
        // Also store in version history
        await CATALOG_KV.put(
          `catalog:${lang}:${catalogId}`,
          JSON.stringify({
            id: dbCatalogId,
            catalogId,
            language: lang,
            totalPages: 18,
            uploadDate: timestamp,
            pdfUrl: pdfKey,
            status: 'active'
          })
        )
      } catch (e) {
        console.error('KV storage error:', e)
      }
    }
    
    return c.json({
      success: true,
      catalogId,
      message: `${lang === 'ko' ? '한국어' : 'English'} catalog uploaded successfully`,
      totalPages: 18,
      dbId: dbCatalogId
    })
    
  } catch (error) {
    console.error('Upload error:', error)
    return c.json({ 
      success: false, 
      error: error.message || 'Upload failed' 
    }, 500)
  }
})

// Get catalog info
uploadApi.get('/api/catalog/:lang', async (c) => {
  const lang = c.req.param('lang')
  const { CATALOG_KV, CATALOG_DB } = c.env
  
  // Demo mode if no storage configured
  if (!CATALOG_KV || !CATALOG_DB) {
    return c.json({
      success: true,
      demo: true,
      catalog: {
        language: lang,
        totalPages: 18,
        available: lang === 'ko',
        pages: Array.from({ length: 18 }, (_, i) => ({
          page_number: i + 1,
          image_url: `/static/catalog-images/page-${String(i + 1).padStart(2, '0')}.jpg`
        }))
      }
    })
  }
  
  try {
    // Get current catalog from KV
    const catalogData = await CATALOG_KV.get(`catalog:${lang}:current`)
    
    if (!catalogData) {
      return c.json({ 
        error: 'No catalog found',
        language: lang,
        available: false 
      }, 404)
    }
    
    const catalog = JSON.parse(catalogData)
    
    // Get pages from database
    const pages = await CATALOG_DB.prepare(`
      SELECT page_number, image_url, thumbnail_url
      FROM catalog_pages
      WHERE catalog_id = ?
      ORDER BY page_number
    `).bind(catalog.id).all()
    
    return c.json({
      success: true,
      catalog: {
        ...catalog,
        pages: pages.results
      }
    })
    
  } catch (error) {
    return c.json({ 
      success: false, 
      error: error.message 
    }, 500)
  }
})

// Get all catalog versions
uploadApi.get('/api/catalogs', async (c) => {
  const { CATALOG_DB } = c.env
  
  // If no DB configured, return default catalog
  if (!CATALOG_DB) {
    return c.json({
      success: true,
      catalogs: [
        {
          id: 1,
          language: 'ko',
          version: 'default',
          total_pages: 18,
          upload_date: new Date().toISOString(),
          status: 'active'
        }
      ]
    })
  }
  
  try {
    const catalogs = await CATALOG_DB.prepare(`
      SELECT id, language, version, total_pages, upload_date, status
      FROM catalogs
      ORDER BY upload_date DESC
    `).all()
    
    return c.json({
      success: true,
      catalogs: catalogs.results
    })
    
  } catch (error) {
    return c.json({ 
      success: false, 
      error: error.message 
    }, 500)
  }
})

// Delete catalog
uploadApi.delete('/api/catalog/:id', async (c) => {
  const catalogId = c.req.param('id')
  const { CATALOG_DB, CATALOG_BUCKET } = c.env
  
  // Demo mode if no storage configured
  if (!CATALOG_DB) {
    return c.json({
      success: true,
      demo: true,
      message: 'Demo: Catalog deleted (simulation only)'
    })
  }
  
  try {
    // Get catalog info
    const catalog = await CATALOG_DB.prepare(`
      SELECT * FROM catalogs WHERE id = ?
    `).bind(catalogId).first()
    
    if (!catalog) {
      return c.json({ error: 'Catalog not found' }, 404)
    }
    
    // Delete pages
    await CATALOG_DB.prepare(`
      DELETE FROM catalog_pages WHERE catalog_id = ?
    `).bind(catalogId).run()
    
    // Delete catalog
    await CATALOG_DB.prepare(`
      DELETE FROM catalogs WHERE id = ?
    `).bind(catalogId).run()
    
    // Try to delete from R2 (if exists)
    try {
      const pdfKey = `pdfs/${catalog.language}/${catalog.version}.pdf`
      await CATALOG_BUCKET.delete(pdfKey)
    } catch (e) {
      // Ignore R2 errors
    }
    
    return c.json({
      success: true,
      message: 'Catalog deleted successfully'
    })
    
  } catch (error) {
    return c.json({ 
      success: false, 
      error: error.message 
    }, 500)
  }
})

// Upload single image for a page
uploadApi.post('/api/upload-image/:lang/:page', async (c) => {
  const lang = c.req.param('lang')
  const pageNum = c.req.param('page')
  const { CATALOG_BUCKET } = c.env
  
  try {
    const formData = await c.req.formData()
    const file = formData.get('image') as File
    
    if (!file || !file.type.startsWith('image/')) {
      return c.json({ error: 'Invalid image file' }, 400)
    }
    
    // Store image in R2
    const imageKey = `images/${lang}/page-${pageNum.padStart(2, '0')}.${file.type.split('/')[1]}`
    const imageBuffer = await file.arrayBuffer()
    
    await CATALOG_BUCKET.put(imageKey, imageBuffer, {
      httpMetadata: {
        contentType: file.type
      },
      customMetadata: {
        language: lang,
        pageNumber: pageNum,
        uploadDate: new Date().toISOString()
      }
    })
    
    // Get public URL (you'll need to configure R2 public access)
    const imageUrl = `/r2/${imageKey}`
    
    return c.json({
      success: true,
      imageUrl,
      message: `Page ${pageNum} image uploaded successfully`
    })
    
  } catch (error) {
    return c.json({ 
      success: false, 
      error: error.message 
    }, 500)
  }
})

export default uploadApi