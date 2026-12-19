
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return Response.json({
        project: "REX AI PHONE",
        version: "1.0.0",
        status: "online",
        gemini: Boolean(env.GEMINI_API_KEY)
      });
    }

    return new Response("REX AI PHONE - Gemini Live Backend");
  }
};
