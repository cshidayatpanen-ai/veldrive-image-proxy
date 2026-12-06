
const ALLOWED_HOSTS = new Set([
  "veldrive.com",
  "www.veldrive.com"
]);

export default {
  async fetch(request) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (request.method !== "GET") {
      return new Response("Method not allowed", {
        status: 405,
        headers: cors
      });
    }

    const incoming = new URL(request.url);
    const imageUrl = incoming.searchParams.get("url");

    if (!imageUrl) {
      return new Response("URL gambar wajib diisi", {
        status: 400,
        headers: cors
      });
    }

    let target;
    try {
      target = new URL(imageUrl);
    } catch {
      return new Response("URL tidak valid", {
        status: 400,
        headers: cors
      });
    }

    if (
      target.protocol !== "https:" ||
      !ALLOWED_HOSTS.has(target.hostname)
    ) {
      return new Response("Domain tidak diizinkan", {
        status: 403,
        headers: cors
      });
    }

    try {
      const response = await fetch(target.toString(), {
        redirect: "error"
      });

      if (!response.ok) {
        return new Response("Gambar gagal diambil", {
          status: response.status,
          headers: cors
        });
      }

      const contentType =
        response.headers.get("Content-Type") || "";

      if (!/^image\/(png|jpeg|webp|gif)$/.test(contentType)) {
        return new Response("Format gambar tidak didukung", {
          status: 415,
          headers: cors
        });
      }

      const headers = new Headers(cors);
      headers.set("Content-Type", contentType);
      headers.set("Cache-Control", "public, max-age=300");
      headers.set("X-Content-Type-Options", "nosniff");

      return new Response(response.body, {
        status: 200,
        headers
      });
    } catch {
      return new Response("Gagal menghubungi server gambar", {
        status: 502,
        headers: cors
      });
    }
  }
};
