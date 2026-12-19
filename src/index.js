
const MODEL = "gemini-2.5-flash-native-audio-preview-12-2025";

const PERSONA = `
Kamu adalah REX AI, asisten virtual milik Febrian Maulana.
Kamu profesional, cerdas, asik, dan ramah.
Gunakan bahasa Indonesia sehari-hari, jangan kaku.
Jawab singkat, jelas, dan natural.
Jangan mengarang informasi tentang Febrian.
`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return Response.json({
        project: "REX AI PHONE",
        version: "1.3.0",
        status: "online",
        gemini: Boolean(env.GEMINI_API_KEY)
      });
    }

    if (url.pathname === "/token" && request.method === "POST") {
      if (!env.GEMINI_API_KEY) {
        return Response.json(
          { error: "Gemini API Key belum dipasang" },
          { status: 500 }
        );
      }

      const now = Date.now();

      const payload = {
        uses: 1,
        expireTime: new Date(now + 30 * 60 * 1000).toISOString(),
        newSessionExpireTime: new Date(now + 60 * 1000).toISOString(),
        config: {
          liveConnectConstraints: {
            model: MODEL,
            config: {
              responseModalities: ["AUDIO"],
              systemInstruction: {
                parts: [{ text: PERSONA }]
              },
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: {
                    voiceName: "Charon"
                  }
                }
              }
            }
          }
        }
      };

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1alpha/auth_tokens?key=" +
        encodeURIComponent(env.GEMINI_API_KEY),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        }
      );

      const result = await response.json();

      if (!response.ok) {
        return Response.json({
          error: "Gagal membuat token Gemini",
          http_status: response.status,
          details: result
        }, { status: response.status });
      }

      return Response.json({
        status: "success",
        token: result.name,
        model: MODEL
      });
    }

    return new Response("REX AI PHONE - Gemini Live Ready");
  }
};
