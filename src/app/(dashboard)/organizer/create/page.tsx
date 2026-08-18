"use client";

import { useState } from "react";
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
    Edit3,
    Save,
    X,
    Plus,
    Trash2
} from "lucide-react";
import { Card, Button } from "@/components/ui";

export default function CreateEventPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [aiGenerating, setAiGenerating] = useState(false);
    const [posterFile, setPosterFile] = useState<File | null>(null);
    const [posterPreview, setPosterPreview] = useState<string | null>(null);
    const [uploadProgress, setUploadProgress] = useState(0);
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

    const [isEditingPlan, setIsEditingPlan] = useState(false);
    const [editablePlan, setEditablePlan] = useState<{
        schedule: string[];
        tasks: string[];
        volunteers: string[];
    } | null>(null);

    const [aiPoster, setAiPoster] = useState<{
        marketingTitle: string;
        caption: string;
        hashtags: string[];
    } | null>(null);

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
            setEditablePlan(data); // Initialize editable version
            setIsEditingPlan(false); // Reset edit mode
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

    const handlePosterUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            alert('Please upload an image file (PNG, JPG, etc.)');
            return;
        }

        // Validate file size (10MB max)
        if (file.size > 10 * 1024 * 1024) {
            alert('File size must be less than 10MB');
            return;
        }

        setPosterFile(file);

        // Create preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setPosterPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
    };

    const handleEditPlan = () => {
        setIsEditingPlan(true);
    };

    const handleSavePlan = () => {
        if (editablePlan) {
            setAiPlan(editablePlan);
        }
        setIsEditingPlan(false);
    };

    const handleCancelEdit = () => {
        setEditablePlan(aiPlan); // Reset to original
        setIsEditingPlan(false);
    };

    const updateScheduleItem = (index: number, value: string) => {
        if (!editablePlan) return;
        const newSchedule = [...editablePlan.schedule];
        newSchedule[index] = value;
        setEditablePlan({ ...editablePlan, schedule: newSchedule });
    };

    const addScheduleItem = () => {
        if (!editablePlan) return;
        setEditablePlan({ ...editablePlan, schedule: [...editablePlan.schedule, "New timeline item"] });
    };

    const removeScheduleItem = (index: number) => {
        if (!editablePlan) return;
        const newSchedule = editablePlan.schedule.filter((_, i) => i !== index);
        setEditablePlan({ ...editablePlan, schedule: newSchedule });
    };

    const updateTaskItem = (index: number, value: string) => {
        if (!editablePlan) return;
        const newTasks = [...editablePlan.tasks];
        newTasks[index] = value;
        setEditablePlan({ ...editablePlan, tasks: newTasks });
    };

    const addTaskItem = () => {
        if (!editablePlan) return;
        setEditablePlan({ ...editablePlan, tasks: [...editablePlan.tasks, "New task"] });
    };

    const removeTaskItem = (index: number) => {
        if (!editablePlan) return;
        const newTasks = editablePlan.tasks.filter((_, i) => i !== index);
        setEditablePlan({ ...editablePlan, tasks: newTasks });
    };

    const updateVolunteerItem = (index: number, value: string) => {
        if (!editablePlan) return;
        const newVolunteers = [...editablePlan.volunteers];
        newVolunteers[index] = value;
        setEditablePlan({ ...editablePlan, volunteers: newVolunteers });
    };

    const addVolunteerItem = () => {
        if (!editablePlan) return;
        setEditablePlan({ ...editablePlan, volunteers: [...editablePlan.volunteers, "New volunteer role"] });
    };

    const removeVolunteerItem = (index: number) => {
        if (!editablePlan) return;
        const newVolunteers = editablePlan.volunteers.filter((_, i) => i !== index);
        setEditablePlan({ ...editablePlan, volunteers: newVolunteers });
    };

    const nextStep = () => setStep(s => s + 1);
    const prevStep = () => setStep(s => s - 1);

    const handlePublish = async () => {
        setLoading(true);
        try {
            const supabase = (await import("@/lib/supabase")).createClient();
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                alert("Please log in to create events");
                setLoading(false);
                return;
            }

            let posterUrl = "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=2070&auto=format&fit=crop";

            // Upload poster if file is selected
            if (posterFile) {
                const fileExt = posterFile.name.split('.').pop();
                const fileName = `${user.id}-${Date.now()}.${fileExt}`;
                const filePath = `event-posters/${fileName}`;

                setUploadProgress(10);

                // Upload to Supabase Storage (Valkyr bucket)
                const { error: uploadError } = await supabase.storage
                    .from('Valkyr')
                    .upload(filePath, posterFile, {
                        cacheControl: '3600',
                        upsert: false
                    });

                if (uploadError) {
                    console.error("Upload error:", uploadError);
                    alert("Failed to upload poster. Creating event with default image.");
                } else {
                    setUploadProgress(50);
                    // Get public URL
                    const { data: urlData } = supabase.storage
                        .from('Valkyr')
                        .getPublicUrl(filePath);

                    if (urlData?.publicUrl) {
                        posterUrl = urlData.publicUrl;
                    }
                    setUploadProgress(80);
                }
            }

            setUploadProgress(90);

            const { error } = await supabase.from('events').insert({
                title: formData.title,
                description: formData.description,
                venue: formData.venue,
                date: formData.date,
                time: formData.time,
                capacity: parseInt(formData.capacity) || 0,
                organizer_id: user.id,
                poster_url: posterUrl
            });

            if (error) {
                console.error("Error creating event:", error);
                alert("Failed to create event: " + error.message);
            } else {
                setUploadProgress(100);
                alert("Event Created Successfully! 🎉");
                router.push("/organizer/events");
            }
        } catch (error) {
            console.error("Error:", error);
            alert("An unexpected error occurred.");
        } finally {
            setLoading(false);
            setUploadProgress(0);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-10">
            <div className="flex items-center justify-between mb-12">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Create New Event</h1>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">
                        {step === 1 ? "Phase 01: Core Definition" : step === 2 ? "Phase 02: Space & Time" : "Phase 03: Neural Strategy"}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    {[1, 2, 3].map((s) => (
                        <div
                            key={s}
                            className={`h-2 rounded-full transition-all duration-700 ${step === s ? "w-10 bg-black shadow-lg" : step > s ? "w-10 bg-emerald-500" : "w-4 bg-slate-100"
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
                        <Card className="p-10 space-y-8 border-none bg-white shadow-2xl shadow-slate-200/50 rounded-4xl">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em]">Event Title</label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    placeholder="e.g. InnovateX Hackathon 2026"
                                    className="w-full bg-slate-50 border border-slate-100 rounded-3xl py-5 px-8 focus:outline-none focus:ring-4 focus:ring-black/5 focus:bg-white transition-all text-xl font-black placeholder:text-slate-300 shadow-inner"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em]">Category</label>
                                    <div className="relative">
                                        <select
                                            value={formData.category}
                                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                            className="w-full bg-slate-50 border border-slate-100 rounded-3xl py-5 px-8 focus:outline-none focus:ring-4 focus:ring-black/5 focus:bg-white transition-all text-sm font-bold appearance-none cursor-pointer shadow-inner pr-12"
                                        >
                                            <option value="Tech">Tech</option>
                                            <option value="Culture">Culture</option>
                                            <option value="Sports">Sports</option>
                                            <option value="Management">Management</option>
                                        </select>
                                        <ArrowRight className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 rotate-90 pointer-events-none" size={18} />
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em]">Expected Capacity</label>
                                    <div className="relative">
                                        <Users className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                        <input
                                            type="number"
                                            value={formData.capacity}
                                            onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                                            placeholder="100"
                                            className="w-full bg-slate-50 border border-slate-100 rounded-3xl py-5 pl-14 pr-8 focus:outline-none focus:ring-4 focus:ring-black/5 focus:bg-white transition-all text-sm font-bold shadow-inner"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em]">Description</label>
                                <textarea
                                    rows={4}
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Tell students what this event is about..."
                                    className="w-full bg-slate-50 border border-slate-100 rounded-3xl py-5 px-8 focus:outline-none focus:ring-4 focus:ring-black/5 focus:bg-white transition-all text-sm font-bold resize-none shadow-inner leading-relaxed"
                                />
                            </div>

                            <div className="flex justify-end pt-4">
                                <Button onClick={nextStep} className="arch-button-capsule px-10 py-7 group">
                                    Next Details <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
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
                        <Card className="p-10 space-y-8 border-none bg-white shadow-2xl shadow-slate-200/50 rounded-4xl">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em]">Date Selection</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                        <input
                                            type="date"
                                            value={formData.date}
                                            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                            className="w-full bg-slate-50 border border-slate-100 rounded-3xl py-5 pl-14 pr-8 focus:outline-none focus:ring-4 focus:ring-black/5 focus:bg-white transition-all text-sm font-bold shadow-inner"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em]">Time Window</label>
                                    <div className="relative">
                                        <Clock className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                        <input
                                            type="time"
                                            value={formData.time}
                                            onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                                            className="w-full bg-slate-50 border border-slate-100 rounded-3xl py-5 pl-14 pr-8 focus:outline-none focus:ring-4 focus:ring-black/5 focus:bg-white transition-all text-sm font-bold shadow-inner"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em]">Venue Coordinates</label>
                                <div className="relative">
                                    <MapPin className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input
                                        type="text"
                                        value={formData.venue}
                                        onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                                        placeholder="e.g. Auditorium B, East Wing"
                                        className="w-full bg-slate-50 border border-slate-100 rounded-3xl py-5 pl-14 pr-8 focus:outline-none focus:ring-4 focus:ring-black/5 focus:bg-white transition-all text-sm font-bold shadow-inner"
                                    />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em]">Visual Identity</label>
                                <input
                                    type="file"
                                    id="poster-upload"
                                    accept="image/*"
                                    onChange={handlePosterUpload}
                                    className="hidden"
                                />
                                <label
                                    htmlFor="poster-upload"
                                    className="border-2 border-dashed border-slate-100 rounded-4xl p-12 flex flex-col items-center justify-center text-slate-400 hover:border-black hover:bg-slate-50/50 transition-all cursor-pointer bg-slate-50 shadow-inner group block"
                                >
                                    {posterPreview ? (
                                        <div className="relative w-full">
                                            <img
                                                src={posterPreview}
                                                alt="Poster preview"
                                                className="w-full h-48 object-cover rounded-2xl mb-4"
                                            />
                                            <p className="text-xs font-black text-slate-900 uppercase tracking-widest text-center">Click to change</p>
                                            <p className="text-[10px] mt-1 font-bold text-slate-400 uppercase tracking-widest text-center">{posterFile?.name}</p>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center mb-4 shadow-sm transition-transform group-hover:scale-110">
                                                <ImageIcon size={32} className="text-slate-300 group-hover:text-black" />
                                            </div>
                                            <p className="text-sm font-black text-slate-900 uppercase tracking-widest leading-none">Upload Poster</p>
                                            <p className="text-[10px] mt-2 font-bold text-slate-400 uppercase tracking-widest">PNG, JPG up to 10MB</p>
                                        </>
                                    )}
                                </label>
                            </div>

                            <div className="flex justify-between gap-3 pt-4">
                                <Button variant="outline" onClick={prevStep} className="px-8 py-7 rounded-full text-[10px] font-black uppercase tracking-widest border-slate-200">Back</Button>
                                <Button onClick={nextStep} className="arch-button-capsule px-10 py-7 group">
                                    Final Review <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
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
                            <div className="lg:col-span-2 space-y-8">
                                <Card className="p-10 border-none bg-white shadow-2xl shadow-slate-200/50 rounded-4xl">
                                    <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase mb-8">Review Configuration</h3>
                                    <div className="grid grid-cols-2 gap-10">
                                        <div>
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 leading-none">Event Title</p>
                                            <p className="font-extrabold text-xl text-slate-900 leading-tight">{formData.title || "Untitled Event"}</p>
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 leading-none">Venue Assignment</p>
                                            <p className="font-extrabold text-xl text-slate-900 leading-tight">{formData.venue || "TBD"}</p>
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 leading-none">Schedule Marker</p>
                                            <p className="text-xl text-slate-900 leading-tight font-black tracking-tight">{formData.date} <br /> @ {formData.time}</p>
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 leading-none">Target Volume</p>
                                            <p className="font-extrabold text-xl text-slate-900 leading-tight">{formData.capacity || "Unlimited"} ATT.</p>
                                        </div>
                                    </div>
                                </Card>

                                {aiPlan && (
                                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                                        <Card className="p-10 border-none bg-black shadow-2xl shadow-black/20 rounded-4xl relative overflow-hidden group">
                                            <div className="absolute top-0 right-0 w-[60%] h-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05)_0%,transparent_70%)]" />
                                            <div className="relative z-10">
                                                <div className="flex items-center justify-between mb-10">
                                                    <div className="flex items-center gap-4">
                                                        <Sparkles className="text-white" size={32} />
                                                        <h3 className="text-2xl font-black text-white tracking-tight uppercase">Neural Strategy Engine</h3>
                                                    </div>
                                                    {!isEditingPlan ? (
                                                        <button
                                                            onClick={handleEditPlan}
                                                            className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-white text-xs font-black uppercase tracking-widest transition-all"
                                                        >
                                                            <Edit3 size={14} /> Modify Plan
                                                        </button>
                                                    ) : (
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                onClick={handleSavePlan}
                                                                className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 rounded-xl text-white text-xs font-black uppercase tracking-widest transition-all"
                                                            >
                                                                <Save size={14} /> Save
                                                            </button>
                                                            <button
                                                                onClick={handleCancelEdit}
                                                                className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-white text-xs font-black uppercase tracking-widest transition-all"
                                                            >
                                                                <X size={14} /> Cancel
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="space-y-10">
                                                    <div>
                                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-3">
                                                            <span className="w-8 h-px bg-slate-800" /> Suggested Timeline
                                                        </p>
                                                        <div className="space-y-4">
                                                            {(isEditingPlan ? editablePlan : aiPlan)?.schedule.map((item, i) => (
                                                                <div key={i} className="flex items-center gap-4">
                                                                    {isEditingPlan ? (
                                                                        <>
                                                                            <input
                                                                                type="text"
                                                                                value={editablePlan?.schedule[i]}
                                                                                onChange={(e) => updateScheduleItem(i, e.target.value)}
                                                                                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-white/20"
                                                                            />
                                                                            <button
                                                                                onClick={() => removeScheduleItem(i)}
                                                                                className="p-2 bg-rose-500/20 hover:bg-rose-500/30 rounded-lg text-rose-400 transition-all"
                                                                            >
                                                                                <Trash2 size={14} />
                                                                            </button>
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <div className="w-2 h-2 rounded-full border border-white/20 group-hover/item:bg-white group-hover/item:scale-125 transition-all" />
                                                                            <span className="text-xs font-bold text-slate-400 group/item transition-colors hover:text-white">{item}</span>
                                                                        </>
                                                                    )}
                                                                </div>
                                                            ))}
                                                            {isEditingPlan && (
                                                                <button
                                                                    onClick={addScheduleItem}
                                                                    className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white text-xs font-bold transition-all w-full justify-center"
                                                                >
                                                                    <Plus size={14} /> Add Timeline Item
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                                        <div>
                                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-6">Execution Tasks</p>
                                                            <div className="space-y-4">
                                                                {(isEditingPlan ? editablePlan : aiPlan)?.tasks.map((item, i) => (
                                                                    <div key={i} className="flex items-center gap-4">
                                                                        {isEditingPlan ? (
                                                                            <>
                                                                                <input
                                                                                    type="text"
                                                                                    value={editablePlan?.tasks[i]}
                                                                                    onChange={(e) => updateTaskItem(i, e.target.value)}
                                                                                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-white/20"
                                                                                />
                                                                                <button
                                                                                    onClick={() => removeTaskItem(i)}
                                                                                    className="p-2 bg-rose-500/20 hover:bg-rose-500/30 rounded-lg text-rose-400 transition-all"
                                                                                >
                                                                                    <Trash2 size={14} />
                                                                                </button>
                                                                            </>
                                                                        ) : (
                                                                            <>
                                                                                <div className="w-5 h-5 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                                                                                    <CheckCircle size={12} className="text-emerald-400" />
                                                                                </div>
                                                                                <span className="text-[11px] font-bold text-slate-400">{item}</span>
                                                                            </>
                                                                        )}
                                                                    </div>
                                                                ))}
                                                                {isEditingPlan && (
                                                                    <button
                                                                        onClick={addTaskItem}
                                                                        className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white text-xs font-bold transition-all w-full justify-center"
                                                                    >
                                                                        <Plus size={14} /> Add Task
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-6">Staffing Logic</p>
                                                            <div className="space-y-4">
                                                                {(isEditingPlan ? editablePlan : aiPlan)?.volunteers.map((item, i) => (
                                                                    <div key={i} className="flex items-center gap-4">
                                                                        {isEditingPlan ? (
                                                                            <>
                                                                                <input
                                                                                    type="text"
                                                                                    value={editablePlan?.volunteers[i]}
                                                                                    onChange={(e) => updateVolunteerItem(i, e.target.value)}
                                                                                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-white/20"
                                                                                />
                                                                                <button
                                                                                    onClick={() => removeVolunteerItem(i)}
                                                                                    className="p-2 bg-rose-500/20 hover:bg-rose-500/30 rounded-lg text-rose-400 transition-all"
                                                                                >
                                                                                    <Trash2 size={14} />
                                                                                </button>
                                                                            </>
                                                                        ) : (
                                                                            <>
                                                                                <Users size={14} className="text-indigo-400" />
                                                                                <span className="text-[11px] font-bold text-slate-400">{item}</span>
                                                                            </>
                                                                        )}
                                                                    </div>
                                                                ))}
                                                                {isEditingPlan && (
                                                                    <button
                                                                        onClick={addVolunteerItem}
                                                                        className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white text-xs font-bold transition-all w-full justify-center"
                                                                    >
                                                                        <Plus size={14} /> Add Volunteer Role
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </Card>
                                    </motion.div>
                                )}
                            </div>

                            <div className="space-y-8">
                                <Card className="p-8 border-none bg-white shadow-2xl shadow-slate-200/50 rounded-4xl">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center shadow-sm">
                                            <Sparkles size={20} className="text-black" />
                                        </div>
                                        <h4 className="font-black text-slate-900 uppercase tracking-widest text-[10px]">AI Co-Pilot</h4>
                                    </div>
                                    <p className="text-xs font-black text-slate-500 mb-8 leading-relaxed uppercase tracking-tight">
                                        Gemini Pro will optimize your event architecture and volunteer distribution.
                                    </p>
                                    <Button
                                        fullWidth
                                        variant="outline"
                                        className="py-6 rounded-full border-slate-200 text-[10px] font-black uppercase tracking-widest hover:bg-black hover:text-white hover:border-black transition-all"
                                        onClick={handleAiPlan}
                                        disabled={aiGenerating}
                                    >
                                        {aiGenerating ? <Loader2 className="animate-spin mr-2" size={16} /> : <Sparkles size={16} className="mr-2" />}
                                        Run Neural Planner
                                    </Button>

                                    <div className="pt-8 mt-8 border-t border-slate-50">
                                        <div className="flex items-center gap-3 mb-6">
                                            <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center shadow-sm">
                                                <ImageIcon size={20} className="text-black" />
                                            </div>
                                            <h4 className="font-black text-slate-900 uppercase tracking-widest text-[10px]">Marketing Kit</h4>
                                        </div>
                                        <p className="text-xs font-black text-slate-500 mb-8 leading-relaxed uppercase tracking-tight">
                                            Generate optimized social captions and high-engagement hashtags.
                                        </p>
                                        <Button
                                            fullWidth
                                            variant="outline"
                                            className="py-6 rounded-full border-slate-200 text-[10px] font-black uppercase tracking-widest hover:bg-black hover:text-white hover:border-black transition-all"
                                            onClick={handleAiPoster}
                                            disabled={aiGenerating}
                                        >
                                            {aiGenerating ? <Loader2 className="animate-spin mr-2" size={16} /> : <Sparkles size={16} className="mr-2" />}
                                            Construct Meta Data
                                        </Button>

                                        {aiPoster && (
                                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-8 p-6 bg-slate-50 rounded-4xl space-y-4 overflow-hidden shadow-inner border border-slate-100">
                                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Headline Recommendation</p>
                                                <p className="text-sm font-black text-slate-900 uppercase leading-tight tracking-tight">{aiPoster.marketingTitle}</p>
                                                <div className="h-px bg-slate-200/50 w-full" />
                                                <div className="flex flex-wrap gap-2">
                                                    {aiPoster.hashtags.map(tag => (
                                                        <span key={tag} className="text-[9px] font-black text-indigo-500 uppercase">{tag}</span>
                                                    ))}
                                                </div>
                                            </motion.div>
                                        )}
                                    </div>
                                </Card>

                                <div className="space-y-4 pt-4">
                                    <Button
                                        fullWidth
                                        className="arch-button-capsule py-8 text-xs font-black tracking-[0.3em]"
                                        onClick={handlePublish}
                                        disabled={loading}
                                    >
                                        {loading ? "INITIALIZING..." : "PUBLISH PROTOCOL"}
                                    </Button>
                                    <Button
                                        fullWidth
                                        variant="ghost"
                                        onClick={prevStep}
                                        className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-black"
                                    >
                                        Return to Logic
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
