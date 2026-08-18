"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
    Search,
    Filter,
    MoreVertical,
    Calendar,
    Users,
    MapPin,
    Clock,
    Plus,
    Trash2,
    Edit
} from "lucide-react";
import { Card, Button } from "@/components/ui";

export default function ManageEventsPage() {
    const [events, setEvents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const supabase = (await import("@/lib/supabase")).createClient();

                // For now, fetch ALL events so we can see the seeded ones.
                // In a real app, you might strict this to: .eq('organizer_id', user.id)
                const { data, error } = await supabase
                    .from('events')
                    .select('*')
                    .order('date', { ascending: true });

                if (error) throw error;

                if (data) {
                    setEvents(data);
                }
            } catch (error) {
                console.error("Error fetching events:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchEvents();
    }, []);

    const filteredEvents = events.filter(e =>
        e.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this event?")) return;

        try {
            const supabase = (await import("@/lib/supabase")).createClient();
            const { error } = await supabase
                .from('events')
                .delete()
                .eq('id', id);

            if (error) throw error;

            setEvents(events.filter(e => e.id !== id));
            alert("Event deleted successfully");
        } catch (error) {
            console.error("Error deleting event:", error);
            alert("Failed to delete event");
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black mb-2">Manage Events</h1>
                    <p className="text-slate-400">View, edit, and manage all your campus events.</p>
                </div>
                <Link href="/organizer/create">
                    <Button className="flex items-center gap-2">
                        <Plus size={20} /> Create New Event
                    </Button>
                </Link>
            </div>

            <Card className="p-1">
                <div className="p-4 flex flex-col md:flex-row gap-4 border-b border-white/5">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                        <input
                            type="text"
                            placeholder="Search events..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 outline-none focus:border-indigo-500/50 transition-colors"
                        />
                    </div>
                    <Button variant="outline" className="flex items-center gap-2">
                        <Filter size={18} /> Filter
                    </Button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/5 text-slate-400 text-xs uppercase tracking-wider">
                                <th className="p-4 font-bold">Event Name</th>
                                <th className="p-4 font-bold">Date & Time</th>
                                <th className="p-4 font-bold">Venue</th>
                                <th className="p-4 font-bold">Status</th>
                                <th className="p-4 font-bold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-slate-500">
                                        Loading events...
                                    </td>
                                </tr>
                            ) : filteredEvents.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-slate-500">
                                        No events found matching your search.
                                    </td>
                                </tr>
                            ) : (
                                filteredEvents.map((event) => (
                                    <tr key={event.id} className="group hover:bg-white/2 transition-colors">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                                                    <Calendar size={20} />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-sm">{event.title}</p>
                                                    <p className="text-xs text-slate-500">{event.capacity} Capacity</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="text-sm">
                                                <p className="font-medium">{new Date(event.date).toLocaleDateString()}</p>
                                                <p className="text-xs text-slate-500">{event.time}</p>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2 text-sm text-slate-400">
                                                <MapPin size={14} />
                                                {event.venue}
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${new Date(event.date) < new Date()
                                                ? 'bg-slate-500/10 text-slate-400'
                                                : 'bg-emerald-500/10 text-emerald-400'
                                                }`}>
                                                {new Date(event.date) < new Date() ? 'Past' : 'Upcoming'}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link href={`/organizer/edit/${event.id}`}>
                                                    <button className="p-2 text-slate-500 hover:text-indigo-400 transition-colors">
                                                        <Edit size={16} />
                                                    </button>
                                                </Link>
                                                <button
                                                    className="p-2 text-slate-500 hover:text-red-400 transition-colors"
                                                    onClick={() => handleDelete(event.id)}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}
