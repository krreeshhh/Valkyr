"use client";

import { useState, useEffect } from "react";
import {
    MessageSquare,
    Star,
    TrendingUp,
    ThumbsUp,
    ThumbsDown,
    Search,
    Filter,
    Calendar,
    User
} from "lucide-react";
import { Card, Button } from "@/components/ui";

export default function FeedbackPage() {
    const [feedbacks, setFeedbacks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        averageRating: 0,
        totalFeedback: 0,
        positiveSentiment: 0
    });

    useEffect(() => {
        const fetchFeedback = async () => {
            try {
                const supabase = (await import("@/lib/supabase")).createClient();
                const { data, error } = await supabase
                    .from('feedback')
                    .select(`
                        id,
                        rating,
                        comment,
                        sentiment,
                        created_at,
                        events (title),
                        profiles (full_name, avatar_url)
                    `)
                    .order('created_at', { ascending: false });

                if (error) throw error;

                if (data && data.length > 0) {
                    setFeedbacks(data);

                    // Calculate stats
                    const total = data.length;
                    const avg = data.reduce((acc, curr) => acc + curr.rating, 0) / total;
                    const positive = data.filter(f => f.sentiment === 'positive').length;

                    setStats({
                        averageRating: avg,
                        totalFeedback: total,
                        positiveSentiment: (positive / total) * 100
                    });
                }
            } catch (error) {
                console.error("Error fetching feedback:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchFeedback();
    }, []);

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black mb-2">Event Feedback</h1>
                    <p className="text-slate-400">Analyze participant sentiment and reviews.</p>
                </div>
                <Button variant="outline" className="flex items-center gap-2">
                    <TrendingUp size={18} /> Generate Report
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="p-6 flex items-center justify-between bg-indigo-500/10 border-indigo-500/20">
                    <div>
                        <p className="text-sm font-bold text-indigo-400 uppercase tracking-wider mb-1">Average Rating</p>
                        <p className="text-3xl font-black">{stats.averageRating.toFixed(1)} <span className="text-lg text-slate-500">/ 5.0</span></p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                        <Star size={24} fill="currentColor" />
                    </div>
                </Card>
                <Card className="p-6 flex items-center justify-between bg-emerald-500/10 border-emerald-500/20">
                    <div>
                        <p className="text-sm font-bold text-emerald-400 uppercase tracking-wider mb-1">Sentiment Score</p>
                        <p className="text-3xl font-black">{stats.positiveSentiment.toFixed(0)}% <span className="text-lg text-slate-500">Positive</span></p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                        <ThumbsUp size={24} />
                    </div>
                </Card>
                <Card className="p-6 flex items-center justify-between bg-white/5">
                    <div>
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Total Reviews</p>
                        <p className="text-3xl font-black">{stats.totalFeedback}</p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-slate-400">
                        <MessageSquare size={24} />
                    </div>
                </Card>
            </div>

            <Card className="p-1">
                <div className="p-4 flex flex-col md:flex-row gap-4 border-b border-white/5">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                        <input
                            type="text"
                            placeholder="Search reviews..."
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 outline-none focus:border-indigo-500/50 transition-colors"
                        />
                    </div>
                    <div className="flex gap-2">
                        <select className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 outline-none">
                            <option>All Events</option>
                            <option>Workshops</option>
                            <option>Hackathons</option>
                        </select>
                    </div>
                </div>

                <div className="divide-y divide-white/5">
                    {loading ? (
                        <div className="p-8 text-center text-slate-500">Loading feedback...</div>
                    ) : feedbacks.length === 0 ? (
                        <div className="p-12 text-center flex flex-col items-center justify-center">
                            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center text-slate-600 mb-4">
                                <MessageSquare size={32} />
                            </div>
                            <h3 className="text-lg font-bold mb-2">No feedback received yet</h3>
                            <p className="text-slate-500 max-w-xs">Reviews will appear here once participants submit their feedback.</p>
                        </div>
                    ) : (
                        feedbacks.map((item) => (
                            <div key={item.id} className="p-6 group hover:bg-white/[0.02] transition-colors">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center font-bold text-slate-300">
                                            {item.profiles?.full_name?.charAt(0) || <User size={20} />}
                                        </div>
                                        <div>
                                            <p className="font-bold text-sm">{item.profiles?.full_name || "Anonymous"}</p>
                                            <div className="flex items-center gap-2 text-xs text-slate-500">
                                                <span>{item.events?.title || "General Event"}</span>
                                                <span>•</span>
                                                <span>{new Date(item.created_at).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <Star
                                                key={star}
                                                size={14}
                                                className={star <= item.rating ? "text-amber-400 fill-amber-400" : "text-slate-700"}
                                            />
                                        ))}
                                    </div>
                                </div>
                                <p className="text-slate-300 text-sm leading-relaxed mb-3">
                                    {item.comment}
                                </p>
                                <div className="flex items-center gap-2">
                                    {item.sentiment === 'positive' && (
                                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                                            <ThumbsUp size={10} /> Positive
                                        </span>
                                    )}
                                    {item.sentiment === 'negative' && (
                                        <span className="px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                                            <ThumbsDown size={10} /> Negative
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </Card>
        </div>
    );
}
