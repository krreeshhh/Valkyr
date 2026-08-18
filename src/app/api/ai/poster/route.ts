import { NextResponse } from "next/server";
import { generateContent } from "@/lib/gemini";

export async function POST(req: Request) {
    try {
        const { title, description } = await req.json();

        const prompt = `
      Create marketing content for a campus event:
      Title: ${title}
      Description: ${description}

      Please provide:
      1. A catchy marketing title
      2. A 2-sentence compelling caption
      3. 5 relevant hashtags

      Format the response as JSON:
      {
        "marketingTitle": "...",
        "caption": "...",
        "hashtags": ["#tag1", ...]
      }
      Only return the JSON.
    `;

        const response = await generateContent(prompt);
        const cleanResponse = response.replace(/```json|```/g, "").trim();

        return NextResponse.json(JSON.parse(cleanResponse));
    } catch (error) {
        console.error("AI Poster API Error:", error);
        return NextResponse.json({ error: "Failed to generate poster content" }, { status: 500 });
    }
}
