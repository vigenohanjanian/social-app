import worker from './index'

export default {
  async fetch(request: Request, env: Parameters<typeof worker.fetch>[1]) {
    const response = await worker.fetch(request, env)
    const headers = new Headers(response.headers)
    headers.set('X-Robots-Tag', 'noindex, nofollow')
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    })
  },
}
