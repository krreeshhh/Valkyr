"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Bell,
    CheckCircle,
    Info,
    AlertTriangle,
    Calendar,
    Award,
    Trash2,
    Check
} from "lucide-react";
import { Card, Button } from "@/components/ui";

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchNotifications = async () => {
        try {
            const supabase = (await import("@/lib/supabase")).createClient();
            const { data: { user } } = await supabase.auth.getUser();

            if (user) {
                const { data, error } = await supabase
                    .from('notifications')
                    .select('*')
                    .eq('user_id', user.id)
                    .order('created_at', { ascending: false });

                if (error) throw error;
                setNotifications(data || []);
            }
        } catch (error) {
            console.error("Error fetching notifications:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const markAsRead = async (id: string) => {
        try {
            const supabase = (await import("@/lib/supabase")).createClient();
            await supabase
                .from('notifications')
                .update({ read: true })
                .eq('id', id);

            setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
        } catch (error) {
            console.error("Error marking as read:", error);
        }
    };

    const markAllAsRead = async () => {
        try {
            const supabase = (await import("@/lib/supabase")).createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                await supabase
                    .from('notifications')
                    .update({ read: true })
                    .eq('user_id', user.id)
                    .eq('read', false);

                setNotifications(notifications.map(n => ({ ...n, read: true })));
            }
        } catch (error) {
            console.error("Error marking all as read:", error);
        }
    };

    const deleteNotification = async (id: string) => {
        try {
            const supabase = (await import("@/lib/supabase")).createClient();
            await supabase
                .from('notifications')
                .delete()
                .eq('id', id);

            setNotifications(notifications.filter(n => n.id !== id));
        } catch (error) {
            console.error("Error deleting notification:", error);
        }
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'achievement': return <Award className="text-amber-400" size={18} />;
            case 'event': return <Calendar className="text-indigo-400" size={18} />;
            case 'alert': return <AlertTriangle className="text-rose-400" size={18} />;
            default: return <Info className="text-cyan-400" size={18} />;
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-10">
            <div className="flex items-end justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black mb-2 flex items-center gap-3">
                        <Bell className="text-indigo-500" /> Notifications
                    </h1>
                    <p className="text-slate-400">Stay updated with event alerts and badge achievements.</p>
                </div>
                {notifications.some(n => !n.read) && (
                    <Button variant="outline" onClick={markAllAsRead} className="text-xs">
                        Mark all as read
                    </Button>
                )}
            </div>

            <div className="space-y-4">
                {loading ? (
                    [1, 2, 3].map(i => (
                        <div key={i} className="h-24 rounded-2xl bg-white/5 animate-pulse" />
                    ))
                ) : notifications.length === 0 ? (
                    <div className="py-20 text-center bg-white/5 rounded-3xl border border-dashed border-white/10">
                        <Bell size={48} className="mx-auto text-slate-700 mb-4" />
                        <h3 className="text-lg font-bold text-slate-400">All clear!</h3>
                        <p className="text-sm text-slate-600">You don&apos;t have any notifications at the moment.</p>
                    </div>
                ) : (
                    <AnimatePresence>
                        {notifications.map((n) => (
                            <motion.div
                                key={n.id}
                                layout
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                            >
                                <Card className={`p-0 overflow-hidden border-white/5 transition-all ${!n.read ? 'bg-indigo-500/5 ring-1 ring-indigo-500/20' : 'opacity-80'}`}>
                                    <div className="p-6 flex items-start gap-4">
                                        <div className={`p-3 rounded-xl bg-white/5 border border-white/10`}>
                                            {getIcon(n.type)}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex justify-between items-start mb-1">
                                                <h3 className={`font-bold ${!n.read ? 'text-white' : 'text-slate-400'}`}>{n.title}</h3>
                                                <span className="text-[10px] text-slate-500 uppercase font-bold tabular-nums">
                                                    {new Date(n.created_at).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-500 mb-4 leading-relaxed">{n.message}</p>
                                            <div className="flex items-center gap-4">
                                                {!n.read && (
                                                    <button
                                                        onClick={() => markAsRead(n.id)}
                                                        className="text-[10px] font-black uppercase text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                                                    >
                                                        <Check size={12} /> Mark as read
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => deleteNotification(n.id)}
                                                    className="text-[10px] font-black uppercase text-slate-600 hover:text-rose-400 flex items-center gap-1 ml-auto"
                                                >
                                                    <Trash2 size={12} /> Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                )}
            </div>
        </div>
    );
}
