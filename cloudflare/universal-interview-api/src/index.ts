interface Env {
  BACKEND_API_URL?: string
  ALLOWED_ORIGIN?: string
}

function json(data: Record<string, unknown>, status: number, origin: string, allowedOrigin: string): Response {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  })
  if (origin && (origin === allowedOrigin || origin === 'http://localhost:5173')) {
    headers.set('Access-Control-Allow-Origin', origin)
    headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    headers.set('Access-Control-Allow-Headers', 'Content-Type, Accept, Authorization')
    headers.set('Vary', 'Origin')
  }
  return new Response(JSON.stringify(data), { status, headers })
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    const origin = request.headers.get('Origin') || ''
    const allowedOrigin = env.ALLOWED_ORIGIN || 'https://universal-interview.pages.dev'

    if (request.method === 'OPTIONS') {
      if (origin !== allowedOrigin && origin !== 'http://localhost:5173') {
        return new Response(null, { status: 403 })
      }
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': origin,
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization',
          'Access-Control-Max-Age': '86400',
          'Vary': 'Origin',
        },
      })
    }

    if (origin && origin !== allowedOrigin && origin !== 'http://localhost:5173') {
      return json({ success: false, message: 'Origin not allowed.' }, 403, '', allowedOrigin)
    }

    if (request.method === 'GET' && url.pathname === '/health') {
      return json({
        success: true,
        application: 'Universal Interview Academy',
        service: 'Cloudflare API Gateway',
        backendConfigured: Boolean(env.BACKEND_API_URL),
      }, 200, origin, allowedOrigin)
    }

    if (request.method !== 'POST' || url.pathname !== '/generate-topic') {
      return json({ success: false, message: 'Endpoint not found.' }, 404, origin, allowedOrigin)
    }

    if (!env.BACKEND_API_URL) {
      return json({
        success: false,
        message: 'Laravel backend URL is not configured yet.',
      }, 503, origin, allowedOrigin)
    }

    try {
      const backendUrl = `${env.BACKEND_API_URL.replace(/\/+$/, '')}/api/generate-topic`
      const headers = new Headers({
        'Content-Type': request.headers.get('Content-Type') || 'application/json',
        'Accept': 'application/json',
      })
      const authorization = request.headers.get('Authorization')
      if (authorization) headers.set('Authorization', authorization)

      const response = await fetch(backendUrl, {
        method: 'POST',
        headers,
        body: await request.text(),
        signal: AbortSignal.timeout(180000),
      })

      const responseHeaders = new Headers({
        'Content-Type': response.headers.get('Content-Type') || 'application/json',
        'Cache-Control': 'no-store',
      })

      if (origin) {
        responseHeaders.set('Access-Control-Allow-Origin', origin)
        responseHeaders.set('Vary', 'Origin')
      }

      return new Response(response.body, {
        status: response.status,
        headers: responseHeaders,
      })
    } catch (error) {
      console.error('Laravel backend proxy failed:', error)
      return json({
        success: false,
        message: 'Unable to connect to the Laravel backend.',
      }, 502, origin, allowedOrigin)
    }
  },
}
