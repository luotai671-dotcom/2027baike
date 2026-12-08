/**
 * Cloudflare Workers + KV 统计接口参考模板（对应前端 /api/stats）
 * 部署时在 wrangler.toml 中绑定 KV 命名空间: STATS_KV
 */
export interface Env {
  STATS_KV: {
    get(key: string): Promise<string | null>
    put(key: string, value: string): Promise<void>
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname !== '/api/stats') {
      return new Response('Not Found', { status: 404 })
    }

    const headers = {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
    }

    if (request.method === 'GET') {
      const slug = url.searchParams.get('slug') || '/'
      const hit = url.searchParams.get('hit') === '1'
      const key = `stats:${slug}`
      const raw = await env.STATS_KV.get(key)
      const data = raw ? JSON.parse(raw) : { views: 0, likes: 0 }

      if (hit) {
        data.views += 1
        await env.STATS_KV.put(key, JSON.stringify(data))
      }

      return new Response(JSON.stringify(data), { headers })
    }

    if (request.method === 'POST') {
      const body = (await request.json()) as { slug?: string; type?: string; delta?: number }
      const slug = body.slug || '/'
      const key = `stats:${slug}`
      const raw = await env.STATS_KV.get(key)
      const data = raw ? JSON.parse(raw) : { views: 0, likes: 0 }

      if (body.type === 'like') {
        const delta = body.delta === -1 ? -1 : 1
        data.likes = Math.max(0, data.likes + delta)
        await env.STATS_KV.put(key, JSON.stringify(data))
      }

      return new Response(JSON.stringify(data), { headers })
    }

    return new Response('Method Not Allowed', { status: 405, headers })
  },
}
