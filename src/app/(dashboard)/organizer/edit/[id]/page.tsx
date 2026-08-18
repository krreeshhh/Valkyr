"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
    Calendar,
    MapPin,
    Clock,
    Users,
    Image as ImageIcon,
    Sparkles,
    ArrowRight,
    CheckCircle,
    Loader2,
} from "lucide-react";
import { Card, Button } from "@/components/ui";

interface EditEventPageProps {
    params: Promise<{ id: string }>;
}

export default function EditEventPage({ params }: EditEventPageProps) {
    const { id: eventId } = use(params);
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [aiGenerating, setAiGenerating] = useState(false);
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        venue: "",
        date: "",
        time: "",
        capacity: "",
        category: "Tech",
    });

    const [aiPlan, setAiPlan] = useState<{
        schedule: string[];
        tasks: string[];
        volunteers: string[];
    } | null>(null);

    const [aiPoster, setAiPoster] = useState<{
        marketingTitle: string;
        caption: string;
        hashtags: string[];
    } | null>(null);

    useEffect(() => {
        const fetchEvent = async () => {
            try {
                const supabase = (await import("@/lib/supabase")).createClient();
                const { data, error } = await supabase
                    .from('events')
                    .select('*')
                    .eq('id', eventId)
                    .single();

                if (error) throw error;
                if (data) {
                    setFormData({
                        title: data.title || "",
                        description: data.description || "",
                        venue: data.venue || "",
                        date: data.date || "",
                        time: data.time || "",
                        capacity: data.capacity?.toString() || "",
                        category: data.category || "Tech",
                    });
                }
            } catch (error) {
                console.error("Error fetching event:", error);
                alert("Failed to load event data.");
                router.push("/organizer/events");
            } finally {
                setFetching(false);
            }
        };

        fetchEvent();
    }, [eventId, router]);

    const handleAiPlan = async () => {
        if (!formData.title) {
            alert("Please enter at least an event title first.");
            return;
        }
        setAiGenerating(true);
        try {
            const res = await fetch("/api/ai/planner", {
                method: "POST",
                body: JSON.stringify({
                    title: formData.title,
                    description: formData.description,
                    category: formData.category,
                    capacity: formData.capacity
                })
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error);
            setAiPlan(data);
        } catch (error: any) {
            console.error(error);
            alert("AI Generation failed: " + error.message);
        } finally {
            setAiGenerating(false);
        }
    };

    const handleAiPoster = async () => {
        if (!formData.title) return;
        setAiGenerating(true);
        try {
            const res = await fetch("/api/ai/poster", {
                method: "POST",
                body: JSON.stringify({
                    title: formData.title,
                    description: formData.description
                })
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error);
            setAiPoster(data);
        } catch (error: any) {
            console.error(error);
            alert("Poster AI Generation failed");
        } finally {
            setAiGenerating(false);
        }
    };

    const nextStep = () => setStep(s => s + 1);
    const prevStep = () => setStep(s => s - 1);

    const handleUpdate = async () => {
        setLoading(true);
        try {
            const supabase = (await import("@/lib/supabase")).createClient();

            const { error } = await supabase
                .from('events')
                .update({
                    title: formData.title,
                    description: formData.description,
                    venue: formData.venue,
                    date: formData.date,
                    time: formData.time,
                    capacity: parseInt(formData.capacity) || 0,
                    category: formData.category
                })
                .eq('id', eventId);

            if (error) {
                console.error("Error updating event:", error);
                alert("Failed to update event: " + error.message);
            } else {
                alert("Event Updated Successfully! 🎉");
                router.push("/organizer/events");
            }
        } catch (error) {
            console.error("Error:", error);
            alert("An unexpected error occurred.");
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <Loader2 className="animate-spin text-indigo-500" size={40} />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-10">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black mb-2">Edit Event</h1>
                    <p className="text-slate-400">Update the details for "{formData.title}".</p>
                </div>
                <div className="flex items-center gap-2">
                    {[1, 2, 3].map((s) => (
                        <div
                            key={s}
                            className={`w-10 h-1.5 rounded-full transition-all duration-500 ${step >= s ? "bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]" : "bg-white/10"
                                }`}
                        />
                    ))}
                </div>
            </div>

            <AnimatePresence mode="wait">
                {step === 1 && (
                    <motion.div
                        key="step1"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                    >
                        <Card className="p-8 space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-300 uppercase tracking-tight">Event Title</label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-xl font-bold"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-300 uppercase tracking-tight">Category</label>
                                    <select
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-sm"
                                    >
                                        <option>Tech</option>
                                        <option>Culture</option>
                                        <option>Sports</option>
                                        <option>Management</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-300 uppercase tracking-tight">Expected Capacity</label>
                                    <div className="relative">
                                        <Users className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                        <input
                                            type="number"
                                            value={formData.capacity}
                                            onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-6 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-300 uppercase tracking-tight">Description</label>
                                <textarea
                                    rows={4}
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-sm resize-none"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <Button onClick={nextStep} className="flex items-center gap-2">
                                    Next Details <ArrowRight size={18} />
                                </Button>
                            </div>
                        </Card>
                    </motion.div>
                )}

                {step === 2 && (
                    <motion.div
                        key="step2"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                    >
                        <Card className="p-8 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-300 uppercase tracking-tight">Date</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                        <input
                                            type="date"
                                            value={formData.date}
                                            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-6 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-sm"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-300 uppercase tracking-tight">Time</label>
                                    <div className="relative">
                                        <Clock className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                        <input
                                            type="time"
                                            value={formData.time}
                                            onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-6 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-300 uppercase tracking-tight">Venue</label>
                                <div className="relative">
                                    <MapPin className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                    <input
                                        type="text"
                                        value={formData.venue}
                                        onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-6 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-sm"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-between gap-3 pt-4">
                                <Button variant="outline" onClick={prevStep}>Back</Button>
                                <Button onClick={nextStep} className="flex items-center gap-2">
                                    Review & AI Plan <ArrowRight size={18} />
                                </Button>
                            </div>
                        </Card>
                    </motion.div>
                )}

                {step === 3 && (
                    <motion.div
                        key="step3"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-8"
                    >
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2 space-y-6">
                                <Card className="p-8">
                                    <h3 className="text-xl font-bold mb-6">Review Changes</h3>
                                    <div className="grid grid-cols-2 gap-8">
                                        <div>
                                            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Title</p>
                                            <p className="font-bold text-lg">{formData.title}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Venue</p>
                                            <p className="font-bold text-lg">{formData.venue}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Date & Time</p>
                                            <p className="font-bold text-lg">{formData.date} at {formData.time}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Capacity</p>
                                            <p className="font-bold text-lg">{formData.capacity}</p>
                                        </div>
                                    </div>
                                </Card>

                                {aiPlan && (
                                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                                        <Card className="p-8 border-indigo-500/20 bg-indigo-500/5">
                                            <div className="flex items-center gap-2 mb-6">
                                                <Sparkles className="text-indigo-400" size={24} />
                                                <h3 className="text-xl font-bold">AI Helper</h3>
                                            </div>
                                            <div className="space-y-4">
                                                <p className="text-sm text-slate-300 italic">"Plan regenerated with updated details."</p>
                                            </div>
                                        </Card>
                                    </motion.div>
                                )}
                            </div>

                            <div className="space-y-6">
                                <Card className="p-6">
                                    <h4 className="font-bold mb-4 flex items-center gap-2">
                                        <Sparkles size={16} className="text-indigo-400" />
                                        AI Tools
                                    </h4>
                                    <Button
                                        fullWidth
                                        variant="outline"
                                        className="border-indigo-500/50 text-indigo-400 hover:bg-indigo-500/10 mb-4"
                                        onClick={handleAiPlan}
                                        disabled={aiGenerating}
                                    >
                                        {aiGenerating ? <Loader2 className="animate-spin mr-2" size={16} /> : <Sparkles size={16} className="mr-2" />}
                                        Regenerate Plan
                                    </Button>
                                </Card>

                                <div className="pt-6 border-t border-white/5 space-y-3">
                                    <Button
                                        fullWidth
                                        onClick={handleUpdate}
                                        disabled={loading}
                                    >
                                        {loading ? "Updating..." : "Save Changes"}
                                    </Button>
                                    <Button fullWidth variant="ghost" onClick={prevStep}>Back to Edit</Button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
