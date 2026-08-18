"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui";
import { User, Trophy, Medal, Award, Star } from "lucide-react";
import { motion } from "framer-motion";

export default function LeaderboardPage() {
    const [users, setUsers] = useState<any[]>([]);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            const supabase = (await import("@/lib/supabase")).createClient();
            const { data: { user } } = await supabase.auth.getUser();

            if (user) {
                // Fetch current user
                const { data: profile } = await supabase
                    .from("profiles")
                    .select("*")
                    .eq("id", user.id)
                    .single();
                setCurrentUser(profile);
            }

            // Fetch top 50 users by points
            const { data: topUsers } = await supabase
                .from("profiles")
                .select("*")
                .order("points", { ascending: false })
                .limit(50);

            if (topUsers) {
                setUsers(topUsers);
            }
            setLoading(false);
        };
        fetchLeaderboard();
    }, []);

    const getRankIcon = (index: number) => {
        if (index === 0) return <Trophy className="text-yellow-400" size={24} />;
        if (index === 1) return <Medal className="text-slate-300" size={24} />;
        if (index === 2) return <Medal className="text-amber-600" size={24} />;
        return <span className="font-bold text-slate-500 w-6 text-center">{index + 1}</span>;
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Valkyr Elite</h1>
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-2">Top students building the future on campus.</p>
                </div>
                {currentUser && (
                    <Card className="px-10 py-5 flex items-center gap-10 border-none bg-white shadow-2xl shadow-slate-200 transition-transform hover:scale-105">
                        <div className="text-right">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Your Rank</p>
                            <p className="text-3xl font-black text-black tracking-tighter">#{users.findIndex(u => u.id === currentUser.id) + 1 || "-"}</p>
                        </div>
                        <div className="w-px h-10 bg-slate-100"></div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Your Influence</p>
                            <p className="text-3xl font-black text-black tracking-tighter">{currentUser.points?.toLocaleString() || 0} pts</p>
                        </div>
                    </Card>
                )}
            </div>

            <Card className="border-none bg-white shadow-2xl shadow-slate-200/50 overflow-hidden p-0 rounded-[2.5rem]">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-slate-50 bg-slate-50/50">
                                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] w-24 text-center">Rank</th>
                                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Pioneer</th>
                                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Badges</th>
                                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Influence</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                [...Array(5)].map((_, i) => (
                                    <tr key={i}>
                                        <td className="p-8 text-center"><div className="h-8 w-8 bg-slate-100 rounded-full mx-auto animate-pulse"></div></td>
                                        <td className="p-8"><div className="h-8 w-48 bg-slate-100 rounded-xl animate-pulse"></div></td>
                                        <td className="p-8"><div className="h-8 w-12 bg-slate-100 rounded-lg ml-auto animate-pulse"></div></td>
                                        <td className="p-8"><div className="h-8 w-24 bg-slate-100 rounded-lg ml-auto animate-pulse"></div></td>
                                    </tr>
                                ))
                            ) : (
                                users.map((user, index) => (
                                    <motion.tr
                                        key={user.id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        className={`group hover:bg-slate-50 transition-all ${currentUser?.id === user.id ? "bg-slate-50/80" : ""}`}
                                    >
                                        <td className="px-8 py-8 text-center">
                                            <div className="flex justify-center items-center">
                                                {getRankIcon(index)}
                                            </div>
                                        </td>
                                        <td className="px-8 py-8">
                                            <div className="flex items-center gap-5">
                                                <div className="w-14 h-14 rounded-[1.25rem] bg-slate-100 flex items-center justify-center border-2 border-white shadow-xl shadow-slate-200/50 overflow-hidden transition-transform group-hover:scale-110">
                                                    {user.avatar_url ? (
                                                        <img src={user.avatar_url} alt={user.full_name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <User size={22} className="text-slate-400" />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className={`text-sm font-black uppercase tracking-tight ${currentUser?.id === user.id ? "text-black" : "text-slate-800 group-hover:text-black transition-colors"}`}>
                                                        {user.full_name || "Anonymous User"}
                                                        {currentUser?.id === user.id && <span className="ml-2 text-[10px] text-slate-400">(YOU)</span>}
                                                    </p>
                                                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mt-1">{user.role || "Member"}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-8 text-right">
                                            <div className="flex items-center justify-end gap-2 text-slate-400 font-black text-xs">
                                                <span>0</span>
                                                <Star size={16} className="text-amber-400" fill="currentColor" />
                                            </div>
                                        </td>
                                        <td className="px-8 py-8 text-right">
                                            <div className="inline-block px-5 py-2 rounded-full bg-slate-50 border border-slate-100 font-black text-xs tracking-widest text-black shadow-sm group-hover:bg-white transition-colors">
                                                {user.points?.toLocaleString() || 0} PTS
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}
