import { Hono } from 'hono'
import { cors } from 'hono/cors'
import staticHtmlApp from './static-html-app'

const app = new Hono()

// Enable CORS
app.use('/*', cors())

// Mount static HTML app
app.route('/', staticHtmlApp)

// Redirect root to catalog
app.get('/', (c) => {
  return c.redirect('/catalog')
})

export default app