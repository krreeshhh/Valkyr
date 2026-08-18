"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
    Users,
    CheckCircle,
    XCircle,
    Search,
    Filter,
    MoreVertical,
    Mail,
    Award
} from "lucide-react";
import { Card, Button } from "@/components/ui";

function VolunteersContent() {
    const [volunteers, setVolunteers] = useState<any[]>([]);
    const [events, setEvents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");
    const [isRecruitModalOpen, setIsRecruitModalOpen] = useState(false);
    const [recruitEmail, setRecruitEmail] = useState("");
    const [selectedEventId, setSelectedEventId] = useState("");
    const [recruitTask, setRecruitTask] = useState("");
    const [recruiting, setRecruiting] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const searchParams = useSearchParams();

    const fetchVolunteers = async () => {
        try {
            const supabase = (await import("@/lib/supabase")).createClient();
            const { data, error } = await supabase
                .from('volunteers')
                .select(`
                    id,
                    task,
                    status,
                    events (id, title),
                    profiles (full_name, email, avatar_url)
                `);

            if (error) throw error;
            if (data) setVolunteers(data);
        } catch (error) {
            console.error("Error fetching volunteers:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchEvents = async () => {
        try {
            const supabase = (await import("@/lib/supabase")).createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data, error } = await supabase
                    .from('events')
                    .select('id, title')
                    .eq('organizer_id', user.id);
                if (data) {
                    setEvents(data);
                    if (data.length > 0) setSelectedEventId(data[0].id);
                }
            }
        } catch (error) {
            console.error("Error fetching events:", error);
        }
    };

    useEffect(() => {
        fetchVolunteers();
        fetchEvents();
    }, []);

    const handleRecruit = async (e: React.FormEvent) => {
        e.preventDefault();
        setRecruiting(true);
        try {
            const supabase = (await import("@/lib/supabase")).createClient();

            // 1. Find user by email
            const { data: profile, error: profileError } = await supabase
                .from('profiles')
                .select('id')
                .eq('email', recruitEmail)
                .single();

            if (profileError || !profile) {
                alert("User not found with this email. They must have a Valkyr account first.");
                return;
            }

            // 2. Assign as volunteer
            const { error: volunteerError } = await supabase
                .from('volunteers')
                .insert({
                    event_id: selectedEventId,
                    user_id: profile.id,
                    task: recruitTask,
                    status: 'assigned'
                });

            if (volunteerError) {
                if (volunteerError.code === '23505') {
                    alert("This user is already a volunteer for this event.");
                } else {
                    throw volunteerError;
                }
            } else {
                // 3. Send Notifications
                const eventTitle = events.find(e => e.id === selectedEventId)?.title || "an event";

                // A. In-App Notification (Top Bell)
                await supabase.from('notifications').insert({
                    user_id: profile.id,
                    title: "New Volunteer Assignment",
                    message: `You have been recruited as a volunteer for ${eventTitle}. Task: ${recruitTask}`,
                    read: false
                });

                // B. Email Notification (Mock)
                // In a production app, this would call an API route sending an email via SendGrid/Resend
                console.log(`[EMAIL DISPATCH] To: ${recruitEmail} | Subject: Volunteer Assignment | Body: You have been recruited for ${eventTitle}.`);

                alert(`Volunteer recruited successfully! A notification has been sent to ${recruitEmail}.`);

                setIsRecruitModalOpen(false);
                setRecruitEmail("");
                setRecruitTask("");
                fetchVolunteers();
            }
        } catch (error) {
            console.error("Recruitment error:", error);
            alert("Failed to recruit volunteer.");
        } finally {
            setRecruiting(false);
        }
    };

    const filteredVolunteers = volunteers.filter(v => {
        const queryTaskId = searchParams.get('task');

        // If searching specifically for a task from URL (and no local search override)
        if (queryTaskId && !searchTerm) {
            return v.id === queryTaskId;
        }

        if (filter !== "all" && v.status !== filter) return false;

        if (searchTerm) {
            const lowerSearch = searchTerm.toLowerCase();
            const nameMatch = v.profiles?.full_name?.toLowerCase().includes(lowerSearch);
            const taskMatch = v.task?.toLowerCase().includes(lowerSearch);
            const emailMatch = v.profiles?.email?.toLowerCase().includes(lowerSearch);
            return nameMatch || taskMatch || emailMatch;
        }

        return true;
    });

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black mb-2">Volunteer Management</h1>
                    <p className="text-slate-400">Track and coordinate your event team.</p>
                </div>
                <Button
                    onClick={() => setIsRecruitModalOpen(true)}
                    className="flex items-center gap-2"
                >
                    <Users size={20} /> Recruitment Portal
                </Button>
            </div>

            {/* Recruitment Modal */}
            <AnimatePresence>
                {isRecruitModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="w-full max-w-md bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-2xl shadow-black/5"
                        >
                            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                                <h3 className="font-black flex items-center gap-2 text-black tracking-tight text-xl">
                                    <Users size={22} /> Recruitment
                                </h3>
                                <button
                                    onClick={() => setIsRecruitModalOpen(false)}
                                    className="p-2 hover:bg-slate-50 rounded-2xl transition-colors text-slate-400"
                                >
                                    <XCircle size={22} />
                                </button>
                            </div>

                            <form onSubmit={handleRecruit} className="p-8 space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] pl-1">Volunteer Email</label>
                                    <div className="relative">
                                        <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                        <input
                                            required
                                            type="email"
                                            value={recruitEmail}
                                            onChange={(e) => setRecruitEmail(e.target.value)}
                                            placeholder="user@university.edu"
                                            className="w-full bg-slate-50 border border-slate-200 rounded-3xl py-4 pl-14 pr-6 outline-none focus:ring-2 focus:ring-black/5 transition-all text-sm font-bold"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] pl-1">Target Event</label>
                                    <select
                                        required
                                        value={selectedEventId}
                                        onChange={(e) => setSelectedEventId(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-3xl py-4 px-6 outline-none focus:ring-2 focus:ring-black/5 transition-all text-sm font-bold appearance-none cursor-pointer"
                                    >
                                        <option value="" disabled className="bg-white">Select an event</option>
                                        {events.map(event => (
                                            <option key={event.id} value={event.id} className="bg-white">{event.title}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] pl-1">Assigned Task</label>
                                    <textarea
                                        required
                                        value={recruitTask}
                                        onChange={(e) => setRecruitTask(e.target.value)}
                                        placeholder="E.g. Registration Desk, Stage Management..."
                                        rows={3}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-3xl py-4 px-6 outline-none focus:ring-2 focus:ring-black/5 transition-all text-sm font-bold resize-none"
                                    />
                                </div>

                                <Button
                                    fullWidth
                                    type="submit"
                                    disabled={recruiting}
                                    className="py-4 font-bold"
                                >
                                    {recruiting ? "Processing Recruitment..." : "Finalize Recruitment"}
                                </Button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <Card className="p-2 border-none">
                <div className="p-6 flex flex-col md:flex-row gap-6 border-b border-slate-100 mb-2">
                    <div className="relative flex-1">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search volunteers..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-full py-3.5 pl-14 pr-6 outline-none focus:ring-2 focus:ring-black/5 transition-all text-sm font-bold"
                        />
                    </div>
                    <div className="flex gap-4">
                        <select
                            className="bg-slate-100 border border-slate-200 rounded-full px-8 py-3 outline-none appearance-none cursor-pointer font-bold text-sm text-slate-900"
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        >
                            <option value="all" className="bg-white">All Team</option>
                            <option value="assigned" className="bg-white">Assigned</option>
                            <option value="completed" className="bg-white">Completed</option>
                        </select>
                    </div>
                </div>

                <div className="p-4 overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-slate-300 text-[10px] font-black uppercase tracking-[0.2em] border-b border-slate-50">
                                <th className="p-6">Volunteer</th>
                                <th className="p-6">Event</th>
                                <th className="p-6">Assigned Task</th>
                                <th className="p-6">Status</th>
                                <th className="p-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-slate-500">Loading volunteers...</td>
                                </tr>
                            ) : filteredVolunteers.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-slate-500">
                                        No volunteers found.
                                    </td>
                                </tr>
                            ) : (
                                filteredVolunteers.map((v) => (
                                    <tr key={v.id} className="group hover:bg-slate-50 transition-all">
                                        <td className="p-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-2xl bg-black flex items-center justify-center text-white font-black text-sm shadow-lg shadow-black/10 transition-transform group-hover:scale-110">
                                                    {v.profiles?.full_name?.charAt(0) || "U"}
                                                </div>
                                                <div>
                                                    <p className="font-black text-slate-900 text-sm tracking-tight">{v.profiles?.full_name || "Unknown User"}</p>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{v.profiles?.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-6 text-[13px] font-bold text-slate-700 uppercase tracking-tight">{v.events?.title || "General"}</td>
                                        <td className="p-6 text-[13px] font-bold text-slate-500 leading-relaxed">{v.task || "Unassigned"}</td>
                                        <td className="p-6">
                                            <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${v.status === 'completed'
                                                ? 'bg-emerald-50 text-emerald-600'
                                                : 'bg-amber-50 text-amber-600'
                                                }`}>
                                                {v.status}
                                            </span>
                                        </td>
                                        <td className="p-6 text-right">
                                            <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button className="p-2.5 rounded-xl bg-slate-50 text-slate-400 hover:text-black hover:bg-slate-100 transition-all" title="Message">
                                                    <Mail size={16} />
                                                </button>
                                                <button className="p-2.5 rounded-xl bg-slate-50 text-slate-400 hover:text-black hover:bg-slate-100 transition-all" title="Award Badge">
                                                    <Award size={16} />
                                                </button>
                                                <button className="p-2.5 rounded-xl bg-slate-50 text-slate-400 hover:text-black hover:bg-slate-100 transition-all">
                                                    <MoreVertical size={16} />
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

export default function VolunteersPage() {
    return (
        <Suspense fallback={<div className="p-8 text-center text-slate-400 font-bold">Syncing Volunteers...</div>}>
            <VolunteersContent />
        </Suspense>
    );
}
