export async function summarizeResponse(params: {
  name: string;
  choice: string;
  message: string;
}): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return "Summary unavailable (AI key not configured).";
  }

  const prompt = [
    "Summarize this school event registration message in 1 to 2 short, factual sentences.",
    `Student: ${params.name}`,
    `Event Choice: ${params.choice}`,
    `Message: ${params.message}`,
  ].join("\n");

  try {
    const res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!res.ok) {
      throw new Error(`Gemini HTTP ${res.status}`);
    }

    const data = await res.json();
    const text =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
    return text || "Summary unavailable (empty AI response).";
  } catch {
    return "Summary unavailable (AI service error).";
  }
}