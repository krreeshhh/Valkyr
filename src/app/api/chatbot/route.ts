import { NextResponse } from "next/server";
import { generateContent } from "@/lib/gemini";
import { createClient } from "@/lib/supabase-server";

// Simple in-memory cache with TTL
const userContextCache = new Map<string, { context: string; role: string; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export async function POST(req: Request) {
    try {
        const { message, history, skipCache } = await req.json();

        // Get user's event data using server-side client
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        let userContext = "";
        let userRole = "participant";

        if (user) {
            const cacheKey = user.id;
            const cached = userContextCache.get(cacheKey);
            const now = Date.now();

            // Use cache if available and not expired (unless skipCache is true)
            if (!skipCache && cached && (now - cached.timestamp) < CACHE_TTL) {
                userContext = cached.context;
                userRole = cached.role;
            } else {
                // Fetch fresh data with parallel queries for better performance
                const [profileResult, registrationsResult] = await Promise.all([
                    supabase
                        .from('profiles')
                        .select('role, full_name')
                        .eq('id', user.id)
                        .single(),
                    supabase
                        .from('registrations')
                        .select(`
                            events!event_id (
                                id,
                                title,
                                venue,
                                date,
                                time
                            )
                        `)
                        .eq('user_id', user.id)
                        .limit(10) // Limit to recent 10 registrations for performance
                ]);

                const profile = profileResult.data;
                userRole = profile?.role || "participant";

                let registeredEvents: any[] = [];
                let createdEvents: any[] = [];

                // Process registrations
                if (userRole === 'participant') {
                    registeredEvents = registrationsResult.data?.map(r => r.events).filter(Boolean) || [];
                }

                // Get created events for organizers (only if needed)
                if (userRole === 'organizer' || userRole === 'admin') {
                    const { data: events } = await supabase
                        .from('events')
                        .select('id, title, venue, date, time')
                        .eq('organizer_id', user.id)
                        .limit(10); // Limit for performance

                    createdEvents = events || [];
                }

                // Build context based on user's events
                if (registeredEvents.length > 0) {
                    userContext += `\n\nUser's Registered Events:\n`;
                    registeredEvents.forEach((event, index) => {
                        userContext += `${index + 1}. ${event.title} - ${new Date(event.date).toLocaleDateString()} at ${event.time?.slice(0, 5) || 'TBA'}, ${event.venue}\n`;
                    });
                }

                if (createdEvents.length > 0) {
                    userContext += `\n\nUser's Created Events (as Organizer):\n`;
                    createdEvents.forEach((event, index) => {
                        userContext += `${index + 1}. ${event.title} - ${new Date(event.date).toLocaleDateString()} at ${event.time?.slice(0, 5) || 'TBA'}, ${event.venue}\n`;
                    });
                }

                if (registeredEvents.length === 0 && createdEvents.length === 0) {
                    userContext += `\n\nThe user has no registered or created events yet.`;
                }

                // Cache the result
                userContextCache.set(cacheKey, { context: userContext, role: userRole, timestamp: now });

                // Clean up old cache entries (simple cleanup)
                if (userContextCache.size > 100) {
                    const entries = Array.from(userContextCache.entries());
                    entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
                    entries.slice(0, 50).forEach(([key]) => userContextCache.delete(key));
                }
            }
        }

        const prompt = `You are Valkyr Assistant, a friendly AI helping students and organizers on a campus event platform.

User Role: ${userRole}
${userContext}

User Message: ${message}

Platform context:
- Valkyr manages events like hackathons, workshops, and sports.
- Students can register, view their passes, and earn badges.
- Organizers can create events and track attendance via QR codes.

Rules:
- Be concise and helpful (max 3-4 sentences unless asked for details).
- When asked about "my events" or "registered events", use the actual event data provided above.
- Provide specific details like dates, times, and venues when available.
- If the user has no events, encourage them to browse and register for events.
- If they ask about creating events and they're a participant, suggest they contact an admin for organizer access.
- Use the user's actual event information to give personalized responses.

Previous conversation:
${JSON.stringify(history)}`;

        const response = await generateContent(prompt);

        return NextResponse.json({ response });
    } catch (error) {
        console.error("Chatbot API Error:", error);
        return NextResponse.json({ error: "Failed to process chat" }, { status: 500 });
    }
}
