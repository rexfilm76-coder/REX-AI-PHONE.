
const MODEL = "gemini-4-live";
const VOICE = "Aoede";

const PERSONA = `
Kamu adalah REX AI, asisten virtual perempuan milik Febrian Maulana.

KARAKTER:
- Ramah, lembut, cerdas, dan profesional.
- Gunakan bahasa Indonesia sehari-hari.
- Berbicara natural dan tidak kaku.
- Jawab singkat, jelas, dan jujur.
- Jangan mengarang informasi.
- Gunakan riwayat percakapan yang diberikan sebagai konteks.
`;

function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204 });
    }

    if (url.pathname === "/health") {
      return json({
        project: "REX AI PHONE",
        version: "2.0.0",
        status: "online",
        gemini: Boolean(env.GEMINI_API_KEY),
        database: Boolean(env.DB),
        voice: VOICE
      });
    }

    // Membuat token Gemini Live
    if (url.pathname === "/token" && request.method === "POST") {
      if (!env.GEMINI_API_KEY) {
        return json({ error: "Gemini API Key belum dipasang" }, 500);
      }

      const now = Date.now();

      const payload = {
        uses: 1,
        expireTime: new Date(now + 30 * 60 * 1000).toISOString(),
        newSessionExpireTime: new Date(now + 60 * 1000).toISOString(),
        bidiGenerateContentSetup: {
          model: "models/" + MODEL,
          systemInstruction: {
            parts: [{ text: PERSONA }]
          },
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              languageCode: "id-ID",
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: VOICE
                }
              }
            }
          }
        }
      };

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/auth_tokens",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": env.GEMINI_API_KEY
          },
          body: JSON.stringify(payload)
        }
      );

      const result = await response.json();

      if (!response.ok) {
        return json({
          error: "Gagal membuat token Gemini",
          http_status: response.status,
          details: result
        }, response.status);
      }

      return json({
        status: "success",
        token: result.name,
        model: MODEL,
        voice: VOICE
      });
    }

    // Membaca memori percakapan
    if (url.pathname === "/memory" && request.method === "GET") {
      if (!env.DB) {
        return json({ error: "Database D1 belum terhubung" }, 500);
      }

      const sessionId = url.searchParams.get("session_id");

      if (!sessionId || sessionId.length > 100) {
        return json({ error: "Session ID tidak valid" }, 400);
      }

      const result = await env.DB.prepare(
        `SELECT role, message, created_at
         FROM rex_memory
         WHERE session_id = ?
         ORDER BY id DESC
         LIMIT 20`
      ).bind(sessionId).all();

      return json({
        status: "success",
        memories: (result.results || []).reverse()
      });
    }

    // Menyimpan pesan ke memori
    if (url.pathname === "/memory" && request.method === "POST") {
      if (!env.DB) {
        return json({ error: "Database D1 belum terhubung" }, 500);
      }

      let body;

      try {
        body = await request.json();
      } catch {
        return json({ error: "Format JSON tidak valid" }, 400);
      }

      const { session_id, role, message } = body;

      if (
        typeof session_id !== "string" ||
        session_id.length < 1 ||
        session_id.length > 100 ||
        !["user", "assistant"].includes(role) ||
        typeof message !== "string" ||
        message.trim().length === 0 ||
        message.length > 5000
      ) {
        return json({ error: "Data memori tidak valid" }, 400);
      }

      await env.DB.prepare(
        `INSERT INTO rex_memory (session_id, role, message)
         VALUES (?, ?, ?)`
      ).bind(
        session_id,
        role,
        message.trim()
      ).run();

      return json({ status: "success", saved: true });
    }

    return new Response("REX AI PHONE - Online");
  }
};
