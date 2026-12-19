
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return Response.json({
        project: "REX AI PHONE",
        version: "1.1.0",
        status: "online",
        gemini: Boolean(env.GEMINI_API_KEY)
      });
    }

    if (url.pathname === "/gemini-check") {
      return Response.json({
        project: "REX AI PHONE",
        gemini_configured: Boolean(env.GEMINI_API_KEY),
        message: env.GEMINI_API_KEY
          ? "Gemini API Key terdeteksi"
          : "Gemini API Key belum dipasang"
      });
    }

    return new Response("REX AI PHONE - Gemini Live");
  }
};
