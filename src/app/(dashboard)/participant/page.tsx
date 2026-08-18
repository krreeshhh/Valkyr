"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
    Calendar,
    MapPin,
    Clock,
    TrendingUp,
    Award,
    ChevronRight,
    Ticket,
    Download,
    CheckCircle
} from "lucide-react";
import { Card, Button } from "@/components/ui";
import { QRCodeSVG } from "qrcode.react";
import Link from "next/link";



export default function ParticipantDashboard() {
    const [userInfo, setUserInfo] = useState({ name: "Alex Johnson", id: "VALKYR-2026-X83", real_id: "", email: "" });
    const [downloading, setDownloading] = useState(false);
    const [registering, setRegistering] = useState<string | null>(null);
    const [registeredEvents, setRegisteredEvents] = useState<string[]>([]);
    const [events, setEvents] = useState<any[]>([]);
    const [statsData, setStatsData] = useState({
        points: 0,
        attended: 0,
        upcoming: 0,
        rank: 0
    });
    const [badges, setBadges] = useState<any[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            const supabase = (await import("@/lib/supabase")).createClient();
            const { data: { user } } = await supabase.auth.getUser();

            // Fetch Upcoming Events
            const { data: eventsData } = await supabase
                .from('events')
                .select('*')
                .gte('date', new Date().toISOString().split('T')[0])
                .order('date', { ascending: true });

            if (eventsData) {
                setEvents(eventsData.map(e => ({
                    ...e,
                    image: e.poster_url || "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=2070&auto=format&fit=crop",
                    category: "Event"
                })));
            }

            if (user) {
                const { data: profile } = await supabase
                    .from("profiles")
                    .select("full_name, email, points")
                    .eq("id", user.id)
                    .single();

                if (profile) {
                    setUserInfo({
                        name: profile.full_name || "Valkyr User",
                        id: `VALKYR-2026-${user.id.slice(0, 6).toUpperCase()}`,
                        real_id: user.id, // Adding real UUID
                        email: profile.email || user.email || ""
                    });
                }

                // Fetch registrations to update UI state
                const { data: regs } = await supabase
                    .from("registrations")
                    .select("event_id")
                    .eq("user_id", user.id);

                const regEventIds = regs ? regs.map(r => r.event_id) : [];
                setRegisteredEvents(regEventIds);

                // Fetch Attendance
                const { count: attendanceCount } = await supabase
                    .from("attendance")
                    .select("*", { count: 'exact', head: true })
                    .eq("user_id", user.id);

                // Fetch User Badges
                const { data: userBadges } = await supabase
                    .from("user_badges")
                    .select(`
                        awarded_at,
                        badges (
                            name,
                            description,
                            icon_url
                        )
                    `)
                    .eq("user_id", user.id)
                    .limit(3);

                if (userBadges) setBadges(userBadges.map((ub: any) => ub.badges));

                // Calculate Rank
                const { count: usersAhead } = await supabase
                    .from('profiles')
                    .select('*', { count: 'exact', head: true })
                    .gt('points', profile?.points || 0);

                setStatsData({
                    points: profile?.points || 0,
                    attended: attendanceCount || 0,
                    upcoming: regEventIds.length,
                    rank: (usersAhead || 0) + 1
                });
            }
        };
        fetchData();
    }, []);

    const handleRegister = async (eventId: string) => {
        setRegistering(eventId);
        console.log(`Attempting to register for event: ${eventId}`);

        try {
            const supabase = (await import("@/lib/supabase")).createClient();

            // Get current user
            const { data: { user }, error: userError } = await supabase.auth.getUser();

            if (userError || !user) {
                console.error("User not found:", userError);
                alert("Please log in to register for events");
                setRegistering(null);
                return;
            }

            console.log("User ID:", user.id);

            // Check if already registered
            const { data: existing } = await supabase
                .from("registrations")
                .select("id")
                .eq("event_id", eventId)
                .eq("user_id", user.id)
                .single();

            if (existing) {
                alert("You're already registered for this event!");
                setRegistering(null);
                return;
            }

            // Register for event
            const { error } = await supabase
                .from("registrations")
                .insert({
                    event_id: eventId,
                    user_id: user.id,
                    status: "registered"
                });

            if (error) {
                console.error("Registration error:", error);
                alert(`Failed to register: ${error.message}`);
            } else {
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

                setStatsData(prev => ({
                    ...prev,
                    points: newPoints,
                    upcoming: prev.upcoming + 1
                }));

                alert("Successfully registered! +50 Points earned! 🎉");
            }
        } catch (err) {
            console.error("Unexpected error:", err);
            alert("An error occurred. Please try again.");
        } finally {
            setRegistering(null);
        }
    };

    const downloadWalletPass = async () => {
        setDownloading(true);
        try {
            const jsPDF = (await import("jspdf")).default;
            const doc = new jsPDF({
                orientation: "landscape",
                unit: "mm",
                format: [140, 70] // Professional horizontal ticket
            });

            const width = 140;
            const height = 70;

            // 1. Background & Border
            doc.setFillColor(255, 255, 255);
            doc.rect(0, 0, width, height, "F");

            // Side Accents
            doc.setFillColor(0, 0, 0);
            doc.rect(0, 0, 10, height, "F");

            // 2. Main Header
            doc.setTextColor(0, 0, 0);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(24);
            doc.text("UNIVERSAL ACCESS", 20, 20);

            doc.setFontSize(8);
            doc.setTextColor(150, 150, 150);
            doc.text("PURE VALKYR OS // SECURE PROTOCOL V.2.6", 20, 26);

            // 3. Info Grid
            doc.setTextColor(0, 0, 0);
            doc.setFontSize(10);
            doc.setFont("helvetica", "bold");
            doc.text("PASS HOLDER", 20, 45);
            doc.setFontSize(14);
            doc.text(userInfo.name.toUpperCase(), 20, 52);

            doc.setFontSize(10);
            doc.text("NODE IDENTITY", 80, 45);
            doc.setFont("courier", "bold");
            doc.setFontSize(12);
            doc.text(userInfo.id, 80, 52);

            // 4. Branding & Watermark
            doc.setTextColor(245, 245, 245);
            doc.setFontSize(40);
            doc.setFont("helvetica", "bold");
            doc.text("ARCHWELL", width - 50, 35, { align: "center", charSpace: 2 });

            // 5. QR Code Section
            const qrCanvas = document.createElement('canvas');
            const QRCode = (await import("qrcode")).default;
            await QRCode.toCanvas(qrCanvas, JSON.stringify({
                name: userInfo.name,
                id: userInfo.real_id,
                email: userInfo.email,
                type: "UNIVERSAL_ACCESS"
            }), { margin: 1, width: 250 });

            doc.addImage(qrCanvas.toDataURL("image/png"), 'PNG', width - 40, 35, 30, 30);

            // 6. Cutout Simulation
            doc.setFillColor(255, 255, 255);
            doc.circle(0, height / 2, 4, "F");
            doc.circle(width, height / 2, 4, "F");

            doc.setDrawColor(240, 240, 240);
            doc.setLineDashPattern([2, 2], 0);
            doc.line(10, height / 2, width - 10, height / 2);

            // Save
            doc.save(`Professional-Pass-${userInfo.id}.pdf`);
            alert("Universal Access Pass Synchronized Successfully.");
        } catch (error) {
            console.error("Error generating wallet pass:", error);
            alert("Professional Pass Generation Failed.");
        } finally {
            setDownloading(false);
        }
    };

    const stats = [
        { label: "Points Earned", value: statsData.points.toLocaleString(), icon: Award, color: "text-amber-400" },
        { label: "Events Attended", value: statsData.attended.toString(), icon: Ticket, color: "text-indigo-400" },
        { label: "Upcoming Bookings", value: statsData.upcoming.toString(), icon: Calendar, color: "text-cyan-400" },
        { label: "Leaderboard Rank", value: `#${statsData.rank}`, icon: TrendingUp, color: "text-emerald-400" },
    ];

    return (
        <div className="space-y-10">
            {/* Welcome Header */}
            <div>
                <h1 className="text-4xl font-black mb-2 tracking-tighter text-slate-900">Hello, {userInfo.name.split(' ')[0]}! 👋</h1>
                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Ready to explore what&apos;s happening on campus today?</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat: any, i: number) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                    >
                        <Card className="flex items-center gap-5 hover:shadow-2xl hover:shadow-slate-200 transition-all border-none bg-white">
                            <div className={`p-4 rounded-3xl bg-slate-50 ${stat.color} shadow-sm shadow-slate-100`}>
                                <stat.icon size={22} className="font-bold" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{stat.label}</p>
                                <p className="text-2xl font-black text-slate-900 tracking-tight">{stat.value}</p>
                            </div>
                        </Card>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content: Upcoming Events */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold">Upcoming Events</h2>
                        <Link href="/participant/browse">
                            <Button variant="ghost" className="text-sm flex items-center gap-1">
                                View All <ChevronRight size={16} />
                            </Button>
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {events.length === 0 ? (
                            <div className="col-span-1 md:col-span-2 text-center py-16 bg-slate-50 rounded-[2.5rem] border-2 border-slate-100 border-dashed">
                                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No upcoming events scheduled</p>
                            </div>
                        ) : (
                            events.map((event) => (
                                <motion.div key={event.id} whileHover={{ y: -8 }} transition={{ duration: 0.3 }}>
                                    <Card className="p-0 overflow-hidden group cursor-pointer h-full border-none shadow-xl shadow-slate-200/50 bg-white">
                                        <div className="relative h-56 overflow-hidden">
                                            <Image
                                                src={event.image}
                                                alt={event.title}
                                                fill
                                                className="object-cover transition-transform duration-700 group-hover:scale-110"
                                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                            />
                                            <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                            {event.poster_url && (
                                                <div className="absolute top-5 left-5 px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-md text-black text-[9px] font-black uppercase tracking-widest shadow-lg">
                                                    {event.category || "Event"}
                                                </div>
                                            )}
                                        </div>
                                        <div className="p-8">
                                            <h3 className="text-xl font-black mb-5 group-hover:text-black transition-colors line-clamp-1 uppercase tracking-tight" title={event.title}>{event.title}</h3>
                                            <div className="space-y-3 mb-8">
                                                <div className="flex items-center gap-3 text-slate-500 text-[13px] font-bold">
                                                    <Calendar size={16} className="text-black" />
                                                    <span>{new Date(event.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                                                </div>
                                                <div className="flex items-center gap-3 text-slate-500 text-[13px] font-bold">
                                                    <Clock size={16} className="text-black" />
                                                    <span>{event.time ? event.time.slice(0, 5) : "TBA"}</span>
                                                </div>
                                                <div className="flex items-center gap-3 text-slate-500 text-[13px] font-bold">
                                                    <MapPin size={16} className="text-black" />
                                                    <span className="truncate">{event.venue}</span>
                                                </div>
                                            </div>
                                            <Button
                                                fullWidth
                                                variant={registeredEvents.includes(event.id) ? "secondary" : "black"}
                                                className="py-4 text-[11px] font-black uppercase tracking-widest shadow-xl shadow-black/10 transition-all hover:scale-[1.02] active:scale-[0.98]"
                                                onClick={() => handleRegister(event.id)}
                                                disabled={registering === event.id || registeredEvents.includes(event.id)}
                                            >
                                                {registering === event.id ? (
                                                    "Syncing..."
                                                ) : registeredEvents.includes(event.id) ? (
                                                    <>
                                                        <CheckCircle size={14} className="mr-2" />
                                                        REGISTERED
                                                    </>
                                                ) : (
                                                    "Get Access"
                                                )}
                                            </Button>
                                        </div>
                                    </Card>
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>

                {/* Sidebar Content: Activity & Badges */}
                <div className="space-y-8">
                    <div>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold">Recent Badges</h2>
                            <Link href="/participant/leaderboard" className="text-xs text-indigo-400 font-bold hover:underline flex items-center gap-1">
                                Leaderboard <ChevronRight size={14} />
                            </Link>
                        </div>
                        <Card className="space-y-6 border-none bg-white shadow-xl shadow-slate-200/50 p-8">
                            {badges.length === 0 ? (
                                <div className="text-center py-6">
                                    <div className="w-16 h-16 rounded-3xl bg-slate-50 flex items-center justify-center text-2xl mx-auto mb-4 border border-slate-100 grayscale opacity-50">
                                        🔒
                                    </div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-relaxed">No badges earned yet.<br />Attend events to unlock!</p>
                                </div>
                            ) : (
                                badges.map((badge, idx) => (
                                    <div key={idx} className="flex items-center gap-5 group">
                                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl bg-slate-50 border border-slate-100 shadow-sm transition-transform group-hover:scale-110`}>
                                            {badge.icon_url || "🏅"}
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{badge.name}</p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{badge.description}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                            <Button variant="outline" fullWidth className="py-4 text-[10px] font-black uppercase tracking-widest mt-4">Inventory</Button>
                        </Card>
                    </div>

                    <div>
                        <h2 className="text-xl font-bold mb-6">Access Pass</h2>
                        <Card className="text-center bg-white border-none shadow-2xl shadow-slate-200/60 p-10 group">
                            <div className="w-40 h-40 bg-slate-50 mx-auto rounded-4xl flex items-center justify-center mb-8 border border-slate-100 shadow-inner group-hover:bg-white transition-colors duration-500">
                                <div className="bg-white rounded-3xl p-4 shadow-xl shadow-black/5 ring-1 ring-black/5">
                                    <QRCodeSVG
                                        value={JSON.stringify({ name: userInfo.name, id: userInfo.real_id, email: userInfo.email })}
                                        size={96}
                                        level="H"
                                        includeMargin={false}
                                    />
                                </div>
                            </div>
                            <p className="text-lg font-black text-slate-900 uppercase tracking-tight mb-1">{userInfo.name}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">{userInfo.id}</p>
                            <Button
                                variant="black"
                                className="w-full mt-10 py-5 text-[10px] font-black uppercase tracking-widest shadow-2xl shadow-black/10"
                                onClick={downloadWalletPass}
                                disabled={downloading}
                            >
                                <Download size={14} className="mr-2" />
                                {downloading ? "SYNCING..." : "DOWNLOAD PASS"}
                            </Button>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
