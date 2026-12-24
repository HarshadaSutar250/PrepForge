const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

function extractJson(text) {
  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  const cleaned = text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  return JSON.parse(cleaned);
}

async function generateGeminiJson(prompt, temperature = 0.6) {
  if (!GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        generationConfig: {
          temperature,
          responseMimeType: "application/json",
        },
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }],
          },
        ],
      }),
    }
  );

  const data = await response.json();
  if (!response.ok) {
    const details =
      data?.error?.message ||
      data?.message ||
      `Gemini request failed with status ${response.status}.`;
    throw new Error(details);
  }

  const text = data?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || "")
    .join("")
    .trim();

  return extractJson(text);
}

async function evaluateInterviewAnswer(question, answer) {
  const prompt = `Evaluate this technical interview answer fairly.
Question: ${question.title}
Prompt: ${question.description}
Candidate answer: ${answer}

Return only a JSON object with:
- score: integer from 0 to 100
- feedback: concise, helpful feedback with 2-4 sentences
- strengths: array of short strings
- improvements: array of short strings
Do not include markdown fences.`;

  return generateGeminiJson(prompt, 0.2);
}

module.exports = {
  generateGeminiJson,
  evaluateInterviewAnswer,
};
