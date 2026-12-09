// Runs on Cloudflare for film files only (see "run_worker_first" in wrangler.jsonc).
//
// Cloudflare's static file hosting always sends a whole file. Phones, Safari above all, ask
// for a film in pieces ("Range: bytes=...") and will not play or skip without them. This
// answers such a request with just the piece asked for. Everything else about the response
// (the file itself, its headers) still comes from the static files.

const sizes = new Map(); // ETag -> length in bytes

export default {
  async fetch(request, env) {
    const wanted = request.headers.get("Range");
    const plain = request.method === "GET" || request.method === "HEAD";

    if (!wanted || !plain) {
      const whole = await env.ASSETS.fetch(request);
      const out = new Response(whole.body, whole);
      if (whole.status === 200) out.headers.set("Accept-Ranges", "bytes");
      return out;
    }

    // Ask the static files for the whole film, then cut the piece out of it.
    const ask = new Headers(request.headers);
    ask.delete("Range");
    ask.delete("If-Range");
    const get = () => env.ASSETS.fetch(new Request(request.url, { method: "GET", headers: ask }));
    let whole = await get();
    if (whole.status !== 200 || !whole.body) return whole;

    // The static files do not say how long a film is, and the answer must. So the first time
    // a film is asked for, read it through once to count, and remember the count for this
    // version of the file (its ETag changes when the file does).
    const tag = whole.headers.get("ETag") || request.url;
    let size = sizes.get(tag);
    if (size === undefined) {
      size = await count(whole.body);
      sizes.set(tag, size);
      whole = await get();
      if (whole.status !== 200 || !whole.body) return whole;
    }

    const full = () => {
      const out = new Response(request.method === "HEAD" ? null : whole.body, whole);
      out.headers.set("Accept-Ranges", "bytes");
      if (request.method === "HEAD") whole.body.cancel();
      return out;
    };

    // "If-Range" means: send the piece only if the file is still the one I have.
    const ifRange = request.headers.get("If-Range");
    if (ifRange && ifRange !== whole.headers.get("ETag")) return full();

    const piece = parseRange(wanted, size);
    if (piece === "whole") return full();

    const headers = new Headers(whole.headers);
    headers.set("Accept-Ranges", "bytes");
    if (piece === "none") {
      whole.body.cancel();
      headers.set("Content-Range", `bytes */${size}`);
      headers.delete("Content-Length");
      return new Response(null, { status: 416, headers });
    }

    const { start, end } = piece;
    const length = end - start + 1;
    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
    headers.set("Content-Length", String(length));
    if (request.method === "HEAD") {
      whole.body.cancel();
      return new Response(null, { status: 206, headers });
    }
    const { readable, writable } = new FixedLengthStream(length);
    cut(whole.body, start, length).pipeTo(writable).catch(() => {});
    return new Response(readable, { status: 206, headers });
  },
};

// One piece only: "bytes=5-9", "bytes=5-" or "bytes=-4" (the last four).
// Returns {start, end}, "whole" when the header is not understood (send everything, as the
// HTTP rules say), or "none" when the piece lies outside the file.
export function parseRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m || (m[1] === "" && m[2] === "")) return "whole";
  let start, end;
  if (m[1] === "") {
    const last = Number(m[2]);
    if (last === 0) return "none";
    start = Math.max(0, size - last);
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end)) return "whole";
  if (start >= size || start > end) return "none";
  return { start, end };
}

async function count(body) {
  const reader = body.getReader();
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return total;
    total += value.byteLength;
  }
}

// A stream of `length` bytes of `body`, beginning `start` bytes in.
function cut(body, start, length) {
  const reader = body.getReader();
  let skip = start;
  let left = length;
  return new ReadableStream({
    async pull(controller) {
      for (;;) {
        if (left <= 0) {
          controller.close();
          reader.cancel().catch(() => {});
          return;
        }
        const { done, value } = await reader.read();
        if (done) {
          controller.close();
          return;
        }
        let chunk = value;
        if (skip >= chunk.byteLength) {
          skip -= chunk.byteLength;
          continue;
        }
        if (skip > 0) {
          chunk = chunk.subarray(skip);
          skip = 0;
        }
        if (chunk.byteLength > left) chunk = chunk.subarray(0, left);
        left -= chunk.byteLength;
        controller.enqueue(chunk);
        return;
      }
    },
    cancel(reason) {
      return reader.cancel(reason);
    },
  });
}
