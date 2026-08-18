"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
    Search,
    Filter,
    Calendar,
    MapPin,
    Users,
    Sparkles,
    CheckCircle
} from "lucide-react";
import { Card, Button } from "@/components/ui";

export default function BrowseEvents() {
    const [searchTerm, setSearchTerm] = useState("");
    const [category, setCategory] = useState("All");
    const [registering, setRegistering] = useState<string | null>(null);
    const [registeredEvents, setRegisteredEvents] = useState<string[]>([]);
    const [eventsList, setEventsList] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const searchParams = useSearchParams();

    // Handle URL parameters for search redirection
    useEffect(() => {
        const eventId = searchParams.get("event");
        const venue = searchParams.get("venue");

        if (eventsList.length > 0) {
            if (eventId) {
                const event = eventsList.find(e => e.id === eventId);
                if (event) {
                    setSearchTerm(event.title);
                }
            } else if (venue) {
                setSearchTerm(venue);
            }
        }
    }, [searchParams, eventsList]);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const supabase = (await import("@/lib/supabase")).createClient();
            const { data: { user } } = await supabase.auth.getUser();

            // Fetch All Events
            const { data: eventsData } = await supabase
                .from('events')
                .select('*')
                .order('date', { ascending: true });

            if (eventsData) {
                // Fetch counts for each event
                const eventsWithCounts = await Promise.all(eventsData.map(async (event) => {
                    const { count } = await supabase
                        .from('registrations')
                        .select('*', { count: 'exact', head: true })
                        .eq('event_id', event.id);

                    return {
                        ...event,
                        enrolled: count || 0,
                        image: event.poster_url || "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=2070&auto=format&fit=crop",
                        category: event.category || "Event"
                    };
                }));
                setEventsList(eventsWithCounts);
            }

            if (user) {
                // Fetch user's registrations
                const { data: registrations } = await supabase
                    .from("registrations")
                    .select("event_id")
                    .eq("user_id", user.id);

                if (registrations) {
                    setRegisteredEvents(registrations.map(r => r.event_id));
                }
            }
            setLoading(false);
        };
        fetchData();
    }, []);

    const handleRegister = async (eventId: string) => {
        setRegistering(eventId);
        try {
            const supabase = (await import("@/lib/supabase")).createClient();
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                alert("Please log in to register");
                return;
            }

            const { error } = await supabase
                .from("registrations")
                .insert({
                    event_id: eventId,
                    user_id: user.id,
                    status: "registered"
                });

            if (error) throw error;

            console.log("Registration successful!");
            setRegisteredEvents([...registeredEvents, eventId]);

            // Award Points
            const { data: profile } = await supabase
                .from('profiles')
                .select('points')
                .eq('id', user.id)
                .single();

            const newPoints = (profile?.points || 0) + 50;
            await supabase.from('profiles').update({ points: newPoints }).eq('id', user.id);

            // Update local count for the UI
            setEventsList(prev => prev.map(ev =>
                ev.id === eventId ? { ...ev, enrolled: ev.enrolled + 1 } : ev
            ));

            alert("Successfully registered! +50 Points earned! 🎉");
        } catch (err: any) {
            console.error("Registration error:", err);
            alert(`Failed to register: ${err.message}`);
        } finally {
            setRegistering(null);
        }
    };

    const filteredEvents = eventsList.filter(e => {
        const matchesSearch = e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (e.description && e.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (e.venue && e.venue.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesCategory = category === "All" || category === "All Categories" || e.category === category;
        return matchesSearch && matchesCategory;
    });

    return (
        <div className="space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black mb-2">Explore Events</h1>
                    <p className="text-slate-400">Discover and register for the latest campus activities.</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="bg-black/80 backdrop-blur-md text-white rounded-full px-5 py-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest shadow-xl border border-white/10 glass-glow">
                        <Sparkles size={14} className="text-white" /> AI Recommended
                    </div>
                </div>
            </div>

            <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-1 relative group">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-black transition-colors" size={18} />
                    <input
                        type="text"
                        placeholder="Search events by title, description or category..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white/40 backdrop-blur-xl border border-white/40 rounded-full py-4 pl-14 pr-6 focus:outline-none focus:ring-2 focus:ring-black/5 transition-all text-sm font-bold shadow-sm"
                    />
                </div>
                <div className="flex items-center gap-3">
                    <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="bg-white/40 backdrop-blur-xl border border-white/40 rounded-full py-4 px-10 focus:outline-none focus:ring-2 focus:ring-black/5 text-sm font-black uppercase tracking-widest appearance-none cursor-pointer shadow-sm text-slate-930"
                    >
                        <option className="bg-white/90">All Categories</option>
                        <option className="bg-white/90">Tech</option>
                        <option className="bg-white/90">Culture</option>
                        <option className="bg-white/90">Sports</option>
                        <option className="bg-white/90">Management</option>
                    </select>
                    <Button variant="outline" className="p-4 rounded-full border-slate-200 hover:bg-slate-50 transition-colors shadow-sm">
                        <Filter size={18} className="text-slate-400" />
                    </Button>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {[1, 2, 3, 4, 8].map(i => (
                        <div key={i} className="h-80 rounded-3xl bg-white/5 animate-pulse border border-white/5" />
                    ))}
                </div>
            ) : filteredEvents.length === 0 ? (
                <div className="text-center py-20 bg-white/5 rounded-3xl border border-white/5 border-dashed">
                    <p className="text-slate-500">No events found matching your criteria.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredEvents.map((event, i) => (
                        <motion.div
                            key={event.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.05 }}
                            whileHover={{ y: -8 }}
                        >
                            <Card className="p-0 overflow-hidden group cursor-pointer flex flex-col h-full border-white/20 shadow-2xl shadow-slate-200/30">
                                <div className="relative h-48 overflow-hidden">
                                    <img
                                        src={event.image}
                                        alt={event.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                    />
                                    <div className="absolute top-4 left-4 px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-md text-black text-[9px] font-black uppercase tracking-widest shadow-lg">
                                        {event.category}
                                    </div>
                                    <div className="absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                                <div className="p-8 flex-1 flex flex-col">
                                    <h3 className="text-xl font-black mb-3 group-hover:text-black transition-colors line-clamp-1 uppercase tracking-tight" title={event.title}>{event.title}</h3>
                                    <p className="text-[13px] font-bold text-slate-400 mb-8 line-clamp-2 leading-relaxed">{event.description || "No description available."}</p>

                                    <div className="space-y-4 mb-8 mt-auto">
                                        <div className="flex items-center gap-3 text-slate-500 text-[13px] font-bold">
                                            <Calendar size={16} className="text-black" />
                                            <span>{new Date(event.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                                        </div>
                                        <div className="flex items-center gap-3 text-slate-500 text-[13px] font-bold">
                                            <MapPin size={16} className="text-black" />
                                            <span className="truncate">{event.venue}</span>
                                        </div>
                                        <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                                            <div className="flex items-center gap-2 text-slate-400 text-[9px] font-black uppercase tracking-widest">
                                                <Users size={14} />
                                                {event.enrolled} JOINED
                                            </div>
                                            {event.capacity && (
                                                <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50 shadow-inner">
                                                    <div
                                                        className="h-full bg-black"
                                                        style={{ width: `${Math.min((event.enrolled / event.capacity) * 100, 100)}%` }}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <Button
                                        fullWidth
                                        variant={registeredEvents.includes(event.id) ? "secondary" : "black"}
                                        className="py-5 text-[11px] font-black uppercase tracking-widest shadow-xl shadow-black/10 transition-all hover:scale-[1.02] active:scale-[0.98]"
                                        onClick={() => handleRegister(event.id)}
                                        disabled={registering === event.id || registeredEvents.includes(event.id)}
                                    >
                                        {registering === event.id ? (
                                            "Syncing..."
                                        ) : registeredEvents.includes(event.id) ? (
                                            <>
                                                <CheckCircle size={16} className="mr-2" />
                                                REGISTERED
                                            </>
                                        ) : (
                                            "Get Entry"
                                        )}
                                    </Button>
                                </div>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}
