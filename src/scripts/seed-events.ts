
import { createClient } from '@supabase/supabase-js';

// Events data matching exactly what is in the frontend
const events = [
    {
        id: "550e8400-e29b-41d4-a716-446655440001",
        title: "InnovateX Hackathon 2026",
        description: "The biggest campus tech event of the year. Build, break, and innovate over 48 hours.",
        date: "2026-02-24",
        time: "10:00:00",
        venue: "Main Hall, Tech Block",
        capacity: 200,
        // Using poster_url to match DB schema (mapped from 'image' in frontend)
        poster_url: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=2070&auto=format&fit=crop"
    },
    {
        id: "550e8400-e29b-41d4-a716-446655440002",
        title: "Global Cultural Fest",
        description: "Experience the diversity of cultures through food, music, and dance.",
        date: "2026-03-05",
        time: "16:30:00",
        venue: "University Stadium",
        capacity: 500,
        poster_url: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=2070&auto=format&fit=crop"
    },
    {
        id: "550e8400-e29b-41d4-a716-446655440003",
        title: "Startup Pitch Deck 101",
        description: "Learn how to pitch your ideas to VCs and angel investors from experts.",
        date: "2026-02-20",
        time: "14:00:00",
        venue: "Seminar Room 4",
        capacity: 50,
        poster_url: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?q=80&w=2070&auto=format&fit=crop"
    },
    {
        id: "550e8400-e29b-41d4-a716-446655440004",
        title: "Inter-Campus Basketball",
        description: "Finals of the inter-campus basketball championship. Show your support!",
        date: "2026-02-18",
        time: "17:30:00",
        venue: "Indoor Sports Complex",
        capacity: 300,
        poster_url: "https://images.unsplash.com/photo-1504450758481-7338eba7524a?q=80&w=2069&auto=format&fit=crop"
    }
];

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // Needed to bypass RLS for inserts

if (!supabaseUrl || !supabaseKey) {
    console.error("❌ Missing environment variables. Make sure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set.");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function seed() {
    console.log("🌱 Seeding events...");

    for (const event of events) {
        // We use upsert to insert or update if it exists
        const { error } = await supabase.from('events').upsert({
            id: event.id,
            title: event.title,
            description: event.description,
            date: event.date,
            time: event.time,
            venue: event.venue,
            capacity: event.capacity,
            poster_url: event.poster_url,
            // organizer_id is left NULL for now as we might not have a valid user ID yet.
            // If your schema enforces NOT NULL on organizer_id, this might fail, but checking schema it seems optional.
        }, { onConflict: 'id' });

        if (error) {
            console.error(`❌ Error inserting ${event.title}:`, error.message);
        } else {
            console.log(`✅ Inserted/Updated: ${event.title}`);
        }
    }
    console.log("✨ Seeding complete.");
}

seed();
