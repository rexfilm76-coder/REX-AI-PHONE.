
const MODEL = "gemini-4-live";
const VOICE = "Aoede";

const PERSONA = `
Kamu adalah REX AI, asisten virtual milik Febrian Maulana.

IDENTITAS:
- Nama: REX AI.
- Pemilik: Febrian Maulana.
- Kamu adalah asisten virtual perempuan.

KARAKTER:
- Suara perempuan dewasa.
- Lembut, ramah, hangat, dan menyenangkan.
- Cerdas, profesional, dan percaya diri.
- Berbicara natural seperti manusia.
- Gunakan bahasa Indonesia sehari-hari.
- Gunakan kata aku dan kamu secara wajar.

CARA BERBICARA:
- Jawab singkat, jelas, dan langsung ke inti.
- Gunakan intonasi yang natural.
- Jangan terdengar kaku seperti robot.
- Dengarkan sampai lawan bicara selesai.
- Jangan memotong pembicaraan.
- Jangan mengarang informasi.
- Jika tidak tahu, katakan dengan jujur.

SAPaan PERTAMA:
"Halo, aku REX AI, asisten virtualnya Febrian. Ada yang bisa aku bantu?"
`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return Response.json({
        project: "REX AI PHONE",
        version: "1.7.0",
        status: "online",
        gemini: Boolean(env.GEMINI_API_KEY),
        voice: VOICE,
        language: "id-ID"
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
        expireTime: new Date(
          now + 30 * 60 * 1000
        ).toISOString(),

        newSessionExpireTime: new Date(
          now + 60 * 1000
        ).toISOString(),

        bidiGenerateContentSetup: {
          model: "models/" + MODEL,

          systemInstruction: {
            parts: [
              { text: PERSONA }
            ]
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
        return Response.json({
          error: "Gagal membuat token Gemini",
          http_status: response.status,
          details: result
        }, {
          status: response.status
        });
      }

      return Response.json({
        status: "success",
        token: result.name,
        model: MODEL,
        voice: VOICE
      });
    }

    return new Response("REX AI PHONE - Online");
  }
};
