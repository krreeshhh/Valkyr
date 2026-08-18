import { NextResponse } from "next/server";
import { generateContent } from "@/lib/gemini";

export async function POST(req: Request) {
    try {
        const { feedbacks } = await req.json(); // Array of strings

        const prompt = `
      Analyze the following feedback for a campus event:
      ${feedbacks.join("\n")}

      Please provide:
      1. A summary of the general sentiment (Positive, Neutral, Negative)
      2. Key strengths mentioned
      3. Areas for improvement
      4. A net promoter score (NPS) estimation (0-10)

      Format the response as JSON:
      {
        "sentiment": "...",
        "strengths": ["...", ...],
        "improvements": ["...", ...],
        "nps": 8.5
      }
      Only return the JSON.
    `;

        const response = await generateContent(prompt);
        const cleanResponse = response.replace(/```json|```/g, "").trim();

        return NextResponse.json(JSON.parse(cleanResponse));
    } catch (error) {
        console.error("AI Feedback API Error:", error);
        return NextResponse.json({ error: "Failed to analyze feedback" }, { status: 500 });
    }
}
