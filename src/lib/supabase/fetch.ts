/**
 * The fetch every server-side Supabase client uses. No import from Next.js, so a plain Node test can load it.
 *  - Every request stops after 10 seconds.
 *  - A read (GET or HEAD) that times out, cannot connect or gets 502/503/504 is tried once more.
 *  - A write is never repeated on its own. The one exception is create_enquiry: it carries the same
 *    request_id every time and the database ignores a second call with that id, so a repeat cannot double-save.
 */
export const SUPABASE_TIMEOUT_MS = 10_000;

const GATEWAY_ERRORS = new Set([502, 503, 504]);
const SAFE_TO_REPEAT = /\/rest\/v1\/rpc\/create_enquiry(\?|$)/;

export function createSupabaseFetch(options: { timeoutMs?: number; base?: typeof fetch } = {}): typeof fetch {
  const timeoutMs = options.timeoutMs ?? SUPABASE_TIMEOUT_MS;
  const base = options.base ?? ((input, init) => fetch(input, init));

  return async (input, init) => {
    const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
    const url = input instanceof Request ? input.url : String(input);
    const repeatable = method === "GET" || method === "HEAD" || (method === "POST" && SAFE_TO_REPEAT.test(url));

    // A Request object's body can be read only once, so each try gets its own copy.
    const spare = repeatable && input instanceof Request ? input.clone() : null;

    const attempt = async (target: RequestInfo | URL) => {
      const timeout = AbortSignal.timeout(timeoutMs);
      const signal = init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout;
      try {
        return await base(target, { ...init, signal });
      } catch (err) {
        if (timeout.aborted) throw new Error(`Supabase did not answer within ${Math.round(timeoutMs / 1000)} seconds`);
        throw err;
      }
    };
    const again = () => attempt(spare ?? input);

    try {
      const res = await attempt(input);
      if (repeatable && GATEWAY_ERRORS.has(res.status)) return await again();
      return res;
    } catch (err) {
      if (!repeatable || init?.signal?.aborted) throw err;
      return again();
    }
  };
}

export const supabaseFetch = createSupabaseFetch();
