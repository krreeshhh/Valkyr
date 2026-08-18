"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Star, MessageSquare, Sparkles } from "lucide-react";
import { Button } from "@/components/ui";

interface FeedbackModalProps {
    isOpen: boolean;
    onClose: () => void;
    eventId: string;
    eventTitle: string;
}

export function FeedbackModal({ isOpen, onClose, eventId, eventTitle }: FeedbackModalProps) {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");
    const [loading, setLoading] = useState(false);

    const [submitted, setSubmitted] = useState(false);
    const [qrData, setQrData] = useState("");

    const handleSubmit = async () => {
        if (rating === 0) {
            alert("Please select a rating");
            return;
        }

        setLoading(true);
        try {
            const supabase = (await import("@/lib/supabase")).createClient();
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                alert("Please log in to submit feedback");
                return;
            }

            // Simple sentiment analysis based on rating
            let sentiment = "neutral";
            if (rating >= 4) sentiment = "positive";
            if (rating <= 2) sentiment = "negative";

            const { error } = await supabase.from("feedback").insert({
                event_id: eventId,
                user_id: user.id,
                rating,
                comment,
                sentiment
            });

            if (error) throw error;

            // Generate photo collection link (placeholder)
            const photoLink = `https://valkyr.photos/events/${eventId}`;
            const QRCode = (await import("qrcode")).default;
            const url = await QRCode.toDataURL(photoLink, { margin: 1, width: 200 });
            setQrData(url);
            setSubmitted(true);
        } catch (error) {
            console.error("Error submitting feedback:", error);
            alert("Failed to submit feedback. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/40 backdrop-blur-md z-50 transition-all"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 30 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 30 }}
                        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-50"
                    >
                        <div className="bg-white rounded-[3rem] p-10 shadow-2xl relative overflow-hidden border-none text-center">
                            {/* Decorative background glow */}
                            <div className="absolute -top-20 -right-20 w-64 h-64 bg-slate-50 rounded-full blur-3xl pointer-events-none" />

                            <button
                                onClick={onClose}
                                className="absolute top-6 right-6 p-3 text-slate-300 hover:text-black transition-all rounded-2xl hover:bg-slate-50"
                            >
                                <X size={20} />
                            </button>

                            {!submitted ? (
                                <>
                                    <div className="mb-10 text-center">
                                        <div className="w-20 h-20 bg-black rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-black/20 transition-transform hover:rotate-6">
                                            <MessageSquare className="text-white" size={32} />
                                        </div>
                                        <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase leading-none">Share <br /> Feedback</h2>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-4">Experience report for <span className="text-black">{eventTitle}</span></p>
                                    </div>

                                    <div className="space-y-10">
                                        <div className="flex justify-center gap-3">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <button
                                                    key={star}
                                                    onClick={() => setRating(star)}
                                                    className="p-1 transition-all hover:scale-125 active:scale-90 focus:outline-none group"
                                                >
                                                    <Star
                                                        size={36}
                                                        className={`transition-all duration-300 ${star <= rating ? "fill-black text-black scale-110 drop-shadow-xl" : "text-slate-100 group-hover:text-slate-200"}`}
                                                    />
                                                </button>
                                            ))}
                                        </div>

                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                                                <Sparkles size={12} /> Detailed Report
                                            </label>
                                            <textarea
                                                value={comment}
                                                onChange={(e) => setComment(e.target.value)}
                                                placeholder="Analyze your experience here..."
                                                rows={4}
                                                className="w-full bg-slate-50 border border-slate-100 rounded-3xl p-6 text-sm font-bold text-slate-900 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-black/5 focus:bg-white transition-all shadow-inner resize-none"
                                            />
                                        </div>

                                        <Button
                                            fullWidth
                                            variant="black"
                                            onClick={handleSubmit}
                                            disabled={loading || rating === 0}
                                            className="py-7 text-[12px] font-black uppercase tracking-[0.3em] rounded-full shadow-2xl shadow-black/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                                        >
                                            {loading ? "ARCHIVING..." : "SUBMIT REPORT"}
                                        </Button>
                                    </div>
                                </>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="py-6"
                                >
                                    <div className="w-20 h-20 bg-emerald-500 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-emerald-500/20">
                                        <Sparkles className="text-white" size={32} />
                                    </div>
                                    <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase mb-4">You&apos;re Awesome!</h2>
                                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-10">Scan to collect event memories</p>

                                    <div className="p-6 bg-slate-50 rounded-[2.5rem] inline-block mb-10 shadow-inner border border-slate-100 ring-4 ring-white">
                                        <img src={qrData} alt="Photo Collection QR" className="w-40 h-40" />
                                    </div>

                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-8 leading-relaxed max-w-[200px] mx-auto">
                                        The <span className="text-black">Valkyr Photo Hub</span> is now open for this event.
                                    </p>

                                    <Button
                                        fullWidth
                                        variant="black"
                                        onClick={onClose}
                                        className="py-6 text-[11px] font-black uppercase tracking-widest rounded-full shadow-xl"
                                    >
                                        Return to Dashboard
                                    </Button>
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
