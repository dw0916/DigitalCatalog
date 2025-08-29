import { Hono } from 'hono'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'

const staticServerApp = new Hono()

// Serve static files directly
staticServerApp.get('/static/*', async (c) => {
  const path = c.req.path.replace('/static/', '')
  
  // Security check - prevent directory traversal
  if (path.includes('..')) {
    return c.text('Invalid path', 400)
  }
  
  try {
    // Try to serve from dist/static first, then public/static
    const distPath = join(process.cwd(), 'dist', 'static', path)
    const publicPath = join(process.cwd(), 'public', 'static', path)
    
    let filePath = ''
    if (existsSync(distPath)) {
      filePath = distPath
    } else if (existsSync(publicPath)) {
      filePath = publicPath
    } else {
      return c.text('File not found', 404)
    }
    
    const fileContent = readFileSync(filePath)
    
    // Determine content type
    let contentType = 'application/octet-stream'
    if (path.endsWith('.jpg') || path.endsWith('.jpeg')) {
      contentType = 'image/jpeg'
    } else if (path.endsWith('.png')) {
      contentType = 'image/png'
    } else if (path.endsWith('.gif')) {
      contentType = 'image/gif'
    } else if (path.endsWith('.svg')) {
      contentType = 'image/svg+xml'
    } else if (path.endsWith('.js')) {
      contentType = 'application/javascript'
    } else if (path.endsWith('.css')) {
      contentType = 'text/css'
    } else if (path.endsWith('.html')) {
      contentType = 'text/html'
    } else if (path.endsWith('.json')) {
      contentType = 'application/json'
    }
    
    return new Response(fileContent, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600'
      }
    })
  } catch (error) {
    console.error('Error serving static file:', error)
    return c.text('Internal server error', 500)
  }
})

export default staticServerApp