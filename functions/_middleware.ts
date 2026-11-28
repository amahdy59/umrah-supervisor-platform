// Pages _headers applies to static assets, not Functions responses.
export async function onRequest(context: { request: Request; next(): Promise<Response> }): Promise<Response> {
  const response = await context.next();
  if (!new URL(context.request.url).pathname.startsWith('/api/')) return response;
  const secured = new Response(response.body, response);
  secured.headers.set('Cache-Control', 'no-store');
  secured.headers.set('Referrer-Policy', 'no-referrer');
  secured.headers.set('X-Content-Type-Options', 'nosniff');
  secured.headers.set('X-Frame-Options', 'DENY');
  return secured;
}
