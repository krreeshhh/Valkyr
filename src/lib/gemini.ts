
// Native fetch implementation to bypass SDK issues
const API_KEY = process.env.GEMINI_API_KEY;
const BASE_URL = "https://generativelanguage.googleapis.com/v1/models";

// Cache for available models
let availableModels: string[] = [];
let modelsCached = false;

async function getAvailableModels(): Promise<string[]> {
    if (modelsCached && availableModels.length > 0) {
        return availableModels;
    }

    try {
        const response = await fetch(`${BASE_URL}?key=${API_KEY}`);
        if (!response.ok) {
            console.error("Failed to list models:", await response.text());
            // Fallback to common model names if listing fails
            return ["gemini-1.5-flash", "gemini-pro"];
        }

        const data = await response.json();
        const models = data.models
            ?.filter((m: any) => m.supportedGenerationMethods?.includes("generateContent"))
            ?.map((m: any) => m.name.replace("models/", "")) || [];

        availableModels = models;
        modelsCached = true;
        console.log("Available Gemini models:", availableModels);
        return availableModels;
    } catch (error) {
        console.error("Error listing models:", error);
        return ["gemini-1.5-flash", "gemini-pro"];
    }
}

export const generateContent = async (prompt: string) => {
    if (!API_KEY) {
        throw new Error("GEMINI_API_KEY is not set in environment variables");
    }

    // Get list of available models
    const models = await getAvailableModels();

    if (models.length === 0) {
        throw new Error("No Gemini models available for this API key");
    }

    let lastError;

    for (const model of models) {
        try {
            const url = `${BASE_URL}/${model}:generateContent?key=${API_KEY}`;

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 500
                    }
                })
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`${response.status} ${response.statusText}: ${errorText}`);
            }

            const data = await response.json();

            if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
                throw new Error("Invalid response format from Gemini API");
            }

            console.log(`Successfully used model: ${model}`);
            return data.candidates[0].content.parts[0].text;

        } catch (error: any) {
            console.warn(`Model ${model} failed:`, error.message);
            lastError = error;
            // Continue to next model
        }
    }

    // If all failed
    throw lastError || new Error("All Gemini models failed");
};

// Mock export to prevent build errors in files importing 'model'
export const model = {
    generateContent: async () => {
        throw new Error("Please import and use the 'generateContent' function directly.");
    }
};
