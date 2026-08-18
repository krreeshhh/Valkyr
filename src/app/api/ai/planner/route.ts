import { NextResponse } from "next/server";
import { generateContent } from "@/lib/gemini";

export async function POST(req: Request) {
  try {
    const { title, description, category, capacity } = await req.json();

    const prompt = `As an expert campus event planner, create a detailed plan for the following event:
Title: ${title}
Category: ${category}
Description: ${description}
Expected Capacity: ${capacity}

Please provide:
1. A timeline schedule (4-5 key time slots)
2. A list of 4 essential tasks for organizers
3. Suggested volunteer roles and counts

You MUST respond with ONLY valid JSON in this exact format (no markdown, no code blocks, no extra text):
{
  "schedule": ["time - activity", "time - activity", "time - activity", "time - activity"],
  "tasks": ["task 1", "task 2", "task 3", "task 4"],
  "volunteers": ["role (count)", "role (count)", "role (count)"]
}`;

    const response = await generateContent(prompt);

    // Extract JSON from response (handle various formats)
    let jsonStr = response.trim();

    // Remove markdown code blocks if present
    jsonStr = jsonStr.replace(/```json\s*/g, '').replace(/```\s*/g, '');

    // Find JSON object boundaries
    const jsonStart = jsonStr.indexOf('{');
    const jsonEnd = jsonStr.lastIndexOf('}');

    if (jsonStart === -1 || jsonEnd === -1) {
      throw new Error('No JSON object found in response');
    }

    jsonStr = jsonStr.substring(jsonStart, jsonEnd + 1);

    // Parse JSON
    const parsedData = JSON.parse(jsonStr);

    // Validate structure
    if (!parsedData.schedule || !parsedData.tasks || !parsedData.volunteers) {
      throw new Error('Invalid JSON structure');
    }

    return NextResponse.json(parsedData);
  } catch (error: any) {
    console.error("AI Planner API Error:", error);
    console.error("Error details:", error.message);

    // Return a fallback plan if AI fails
    return NextResponse.json({
      schedule: [
        "09:00 AM - Registration & Welcome",
        "10:00 AM - Main Event Begins",
        "12:00 PM - Lunch Break",
        "02:00 PM - Afternoon Session",
        "05:00 PM - Closing & Networking"
      ],
      tasks: [
        "Set up venue and equipment",
        "Coordinate with speakers/performers",
        "Manage registration desk",
        "Oversee event logistics"
      ],
      volunteers: [
        "Registration Desk (2)",
        "Technical Support (1)",
        "Event Coordinators (3)",
        "Photography Team (1)"
      ]
    });
  }
}
