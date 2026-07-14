/**
 * Servidor estático para SPA (Single Page Application)
 * - Serve arquivos de /dist com gzip automático
 * - Fallback para index.html em qualquer rota não encontrada (SPA routing)
 * - Headers CORS para compatibilidade com proxies (Genspark preview)
 * - Cache longo para assets com hash, sem cache para index.html
 */
const http  = require('http')
const fs    = require('fs')
const path  = require('path')
const zlib  = require('zlib')

const DIST  = path.resolve(__dirname, 'dist')
const PORT  = parseInt(process.env.PORT || '3000', 10)
const HOST  = process.env.HOST || '0.0.0.0'

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.mjs':  'application/javascript; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif':  'image/gif',
  '.svg':  'image/svg+xml',
  '.ico':  'image/x-icon',
  '.woff': 'font/woff',
  '.woff2':'font/woff2',
  '.ttf':  'font/ttf',
  '.webp': 'image/webp',
  '.mp4':  'video/mp4',
  '.webm': 'video/webm',
  '.txt':  'text/plain; charset=utf-8',
  '.xml':  'application/xml',
}

// Extensões que devem ser comprimidas
const COMPRESSIBLE = new Set(['.html','.js','.mjs','.css','.json','.svg','.xml','.txt'])

// Headers comuns adicionados a todas as respostas
function addCommonHeaders(res, mime, cacheControl) {
  res.setHeader('Content-Type', mime)
  res.setHeader('Cache-Control', cacheControl)
  // CORS: permite que proxies e iframes carreguem os recursos
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Range')
  // Segurança: sem sniffing de MIME, mas sem X-Frame-Options (permite embedding)
  res.setHeader('X-Content-Type-Options', 'nosniff')
  // Timing
  res.setHeader('X-Served-By', 'stg-portal/server.cjs')
}

function serveFile(filePath, req, res) {
  const ext  = path.extname(filePath).toLowerCase()
  const mime = MIME[ext] || 'application/octet-stream'
  const isAsset = filePath.includes(`${path.sep}assets${path.sep}`)

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) return serve404(res)

    // Cache headers: assets hasheados ficam 1 ano, index.html nunca
    const cacheControl = isAsset
      ? 'public, max-age=31536000, immutable'
      : 'no-cache, no-store, must-revalidate'

    addCommonHeaders(res, mime, cacheControl)

    // Gzip se suportado e extensão compressível
    const acceptEncoding = req.headers['accept-encoding'] || ''
    const canGzip = COMPRESSIBLE.has(ext) && /\bgzip\b/.test(acceptEncoding)

    if (canGzip) {
      res.setHeader('Content-Encoding', 'gzip')
      res.setHeader('Vary', 'Accept-Encoding')
      res.writeHead(200)
      fs.createReadStream(filePath).pipe(zlib.createGzip()).pipe(res)
    } else {
      res.setHeader('Content-Length', stat.size)
      res.writeHead(200)
      if (req.method === 'HEAD') {
        res.end()
      } else {
        fs.createReadStream(filePath).pipe(res)
      }
    }
  })
}

function serve404(res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
  res.end('Not Found')
}

const server = http.createServer((req, res) => {
  const start = Date.now()
  const method = req.method || 'GET'

  // Health check dedicado — resposta mínima e rápida
  if (req.url === '/health' || req.url === '/ping') {
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')
    res.writeHead(200)
    res.end(JSON.stringify({ status: 'ok', ts: Date.now() }))
    return
  }

  // Preflight CORS
  if (method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept')
    res.setHeader('Access-Control-Max-Age', '86400')
    res.writeHead(204)
    res.end()
    return
  }

  // Normalizar path — remover query string e fragment
  let urlPath
  try {
    urlPath = decodeURIComponent(req.url.split('?')[0].split('#')[0])
  } catch (_) {
    urlPath = req.url.split('?')[0]
  }
  const safePath = path.normalize(urlPath)
  const filePath = path.join(DIST, safePath)

  // Segurança: bloquear path traversal
  if (!filePath.startsWith(DIST + path.sep) && filePath !== DIST) {
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.writeHead(403, { 'Content-Type': 'text/plain' })
    res.end('Forbidden')
    return
  }

  fs.stat(filePath, (err, stat) => {
    let target = filePath

    if (!err && stat.isDirectory()) {
      // Diretório → tentar index.html dentro
      target = path.join(filePath, 'index.html')
    } else if (err || !stat.isFile()) {
      // Arquivo não encontrado → SPA fallback
      target = path.join(DIST, 'index.html')
    }

    // Log após resolver o target
    res.on('finish', () => {
      const elapsed = Date.now() - start
      console.log(`[stg-portal] ${method} ${req.url} → ${res.statusCode} (${elapsed}ms) [${req.headers['x-forwarded-for'] || req.socket.remoteAddress}]`)
    })

    serveFile(target, req, res)
  })
})

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`[stg-portal] ERRO: Porta ${PORT} já em uso. Execute: fuser -k ${PORT}/tcp`)
  } else {
    console.error('[stg-portal] Erro no servidor:', err.message)
  }
  process.exit(1)
})

server.listen(PORT, HOST, () => {
  console.log(`[stg-portal] ✓ Servidor iniciado em http://${HOST}:${PORT}`)
  console.log(`[stg-portal] ✓ Servindo: ${DIST}`)
  console.log(`[stg-portal] ✓ CORS: habilitado (Access-Control-Allow-Origin: *)`)
  console.log(`[stg-portal] ✓ Gzip: habilitado para JS/CSS/HTML`)
  console.log(`[stg-portal] ✓ SPA routing: fallback para index.html`)
})

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('[stg-portal] Encerrando servidor...')
  server.close(() => process.exit(0))
})
process.on('SIGINT', () => {
  server.close(() => process.exit(0))
})
