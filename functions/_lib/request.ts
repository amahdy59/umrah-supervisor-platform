/** Read a bounded JSON object even when Content-Length is missing or inaccurate. */
export async function readJsonObject<T extends object>(
  request: Request,
  maxBytes: number
): Promise<{ value: T; error?: never } | { value?: never; error: Response }> {
  const tooLarge = () => Response.json({ error: `Request body exceeds ${maxBytes} byte limit` }, { status: 413 });
  if (Number(request.headers.get('content-length') || 0) > maxBytes) return { error: tooLarge() };
  const reader = request.body?.getReader();
  if (!reader) return { error: Response.json({ error: 'A JSON object is required' }, { status: 400 }) };
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maxBytes) {
        void reader.cancel().catch(() => {});
        return { error: tooLarge() };
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(length);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    const parsed: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Expected an object');
    return { value: parsed as T };
  } catch {
    return { error: Response.json({ error: 'A valid JSON object is required' }, { status: 400 }) };
  } finally {
    reader.releaseLock();
  }
}
