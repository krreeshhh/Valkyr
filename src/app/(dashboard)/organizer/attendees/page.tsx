"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    QrCode,
    MapPin,
    Users,
    CheckCircle,
    XCircle,
    Zap,
    Loader2,
    Maximize2,
    RefreshCcw,
    Search
} from "lucide-react";
import { Card, Button } from "@/components/ui";
import { Html5QrcodeScanner, Html5Qrcode } from "html5-qrcode";

export default function AttendeesPage() {
    const [scanning, setScanning] = useState(false);
    const [lastScanned, setLastScanned] = useState<{ name: string, id: string, status: 'success' | 'error', message?: string } | null>(null);
    const [events, setEvents] = useState<any[]>([]);
    const [selectedEvent, setSelectedEvent] = useState("");
    const [recentAttendance, setRecentAttendance] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const scannerRef = useRef<Html5Qrcode | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const supabase = (await import("@/lib/supabase")).createClient();
                const { data: { user } } = await supabase.auth.getUser();

                if (user) {
                    // Fetch events managed by this organizer
                    const { data: eventsData } = await supabase
                        .from('events')
                        .select('id, title')
                        .eq('organizer_id', user.id);

                    if (eventsData && eventsData.length > 0) {
                        setEvents(eventsData);
                        setSelectedEvent(eventsData[0].id);
                        fetchAttendance(eventsData[0].id);
                    }
                }
            } catch (error) {
                console.error("Error fetching events:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();

        return () => {
            if (scannerRef.current && scannerRef.current.isScanning) {
                scannerRef.current.stop().catch(console.error);
            }
        };
    }, []);

    const fetchAttendance = async (eventId: string) => {
        if (!eventId) return;
        try {
            const supabase = (await import("@/lib/supabase")).createClient();

            // Explicitly specify the relationship to avoid ambiguity with scanned_by
            const { data, error } = await supabase
                .from('attendance')
                .select(`
                    id,
                    scanned_at,
                    profiles:user_id (
                        full_name,
                        id,
                        email
                    )
                `)
                .eq('event_id', eventId)
                .order('scanned_at', { ascending: false });

            if (error) {
                console.error("Attendance fetch error:", error);
                return;
            }

            if (data) {
                setRecentAttendance(data.map((item: any) => {
                    const profile = item.profiles;
                    return {
                        name: profile?.full_name || "Guest User",
                        email: profile?.email || "N/A",
                        id: profile?.id ? `P-${profile.id.slice(0, 4).toUpperCase()}` : "P-????",
                        rawId: profile?.id,
                        time: new Date(item.scanned_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                        fullDate: new Date(item.scanned_at).toLocaleString(),
                        status: "Present"
                    };
                }));
            }
        } catch (error) {
            console.error("Error fetching attendance:", error);
        }
    };

    const handleScanSuccess = async (decodedText: string) => {
        if (!selectedEvent) return;

        try {
            let data;
            try {
                data = JSON.parse(decodedText);
            } catch (e) {
                if (decodedText.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
                    data = { id: decodedText, name: "Direct ID" };
                } else {
                    throw new Error("Invalid format: Please scan a valid Valkyr pass");
                }
            }

            const { id: participantId, name: participantName } = data;
            if (!participantId) throw new Error("Invalid QR Code: No user identity found");

            const supabase = (await import("@/lib/supabase")).createClient();
            const { data: { user } } = await supabase.auth.getUser();

            if (participantId === selectedEvent) {
                setLastScanned({
                    name: "Wrong QR",
                    id: "EVENT",
                    status: 'error',
                    message: "You scanned the Event QR, not the Participant Pass"
                });
                return;
            }

            const { data: registration, error: regError } = await supabase
                .from("registrations")
                .select("id")
                .eq("event_id", selectedEvent)
                .eq("user_id", participantId)
                .maybeSingle();

            if (regError) throw regError;

            if (!registration) {
                setLastScanned({
                    name: participantName || "Unknown",
                    id: participantId.slice(0, 8),
                    status: 'error',
                    message: "User not registered for this event"
                });
                return;
            }

            const { error: attendanceError } = await supabase
                .from("attendance")
                .insert({
                    event_id: selectedEvent,
                    user_id: participantId,
                    scanned_by: user?.id
                });

            if (attendanceError) {
                if (attendanceError.code === '23505') {
                    setLastScanned({
                        name: participantName,
                        id: participantId.slice(0, 8),
                        status: 'error',
                        message: "Already checked in"
                    });
                } else {
                    throw attendanceError;
                }
            } else {
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('points')
                    .eq('id', participantId)
                    .single();

                const newPoints = (profile?.points || 0) + 100;
                await supabase.from('profiles').update({ points: newPoints }).eq('id', participantId);

                setLastScanned({
                    name: participantName,
                    id: `VALKYR-${participantId.slice(0, 6).toUpperCase()}`,
                    status: 'success'
                });

                fetchAttendance(selectedEvent);
            }
        } catch (err: any) {
            console.error("Scan processing error:", err);
            setLastScanned({
                name: "Invalid Scan",
                id: "ERR",
                status: 'error',
                message: err.message || "Failed to process scan"
            });
        }
        setTimeout(() => setLastScanned(null), 4000);
    };

    useEffect(() => {
        let subscription: any;
        const setupSubscription = async () => {
            if (!selectedEvent) return;
            const supabase = (await import("@/lib/supabase")).createClient();
            subscription = supabase
                .channel('attendance_changes')
                .on('postgres_changes', {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'attendance',
                    filter: `event_id=eq.${selectedEvent}`
                }, () => {
                    fetchAttendance(selectedEvent);
                })
                .subscribe();
        };
        setupSubscription();
        return () => {
            if (subscription) subscription.unsubscribe();
        };
    }, [selectedEvent]);

    const handlePaste = async (e: any) => {
        const items = e.clipboardData?.items;
        if (!items) return;

        for (const item of items) {
            if (item.type.indexOf("image") !== -1) {
                const blob = item.getAsFile();
                if (!blob) continue;

                const tempId = "reader-temp-file";
                let tempElem = document.getElementById(tempId);
                if (!tempElem) {
                    tempElem = document.createElement('div');
                    tempElem.id = tempId;
                    tempElem.style.display = 'none';
                    document.body.appendChild(tempElem);
                }

                const html5QrCode = new Html5Qrcode(tempId);
                try {
                    setScanning(false);
                    const decodedText = await html5QrCode.scanFile(blob, true);
                    handleScanSuccess(decodedText);
                } catch (err) {
                    setLastScanned({
                        name: "Scan Failed",
                        id: "ERR",
                        status: 'error',
                        message: "No QR code found in pasted image"
                    });
                    setTimeout(() => setLastScanned(null), 4000);
                }
            }
        }
    };

    useEffect(() => {
        window.addEventListener('paste', handlePaste);
        return () => window.removeEventListener('paste', handlePaste);
    }, [selectedEvent, handleScanSuccess]);

    const startScanner = async () => {
        setScanning(true);
        setTimeout(async () => {
            try {
                const scanner = new Html5Qrcode("reader");
                scannerRef.current = scanner;

                const config = {
                    fps: 10,
                    qrbox: { width: 250, height: 250 },
                    aspectRatio: 1.0
                };

                // For mobile, we explicitly request the environment (back) camera
                await scanner.start(
                    { facingMode: "environment" },
                    config,
                    handleScanSuccess,
                    (err) => { /* low level errors */ }
                );
            } catch (err) {
                console.error("Camera start error:", err);
                setScanning(false);
                alert("Could not access camera. Please ensure permissions are granted.");
            }
        }, 100);
    };

    const exportToCSV = () => {
        if (recentAttendance.length === 0) {
            alert("No data synced to export. Scan or refresh first.");
            return;
        }

        const headers = ["Full Name", "Email", "Participant ID", "Check-in Timestamp", "Status"];
        const rows = recentAttendance.map(item => [
            `"${item.name}"`,
            `"${item.email}"`,
            `"${item.rawId}"`,
            `"${item.fullDate}"`,
            `"${item.status}"`
        ]);

        const csvContent = [
            headers.join(","),
            ...rows.map(row => row.join(","))
        ].join("\n");

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        const eventTitle = events.find(e => e.id === selectedEvent)?.title || "Event";
        link.setAttribute("download", `Attendance_${eventTitle.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const stopScanner = async () => {
        if (scannerRef.current) {
            try {
                if (scannerRef.current.isScanning) {
                    await scannerRef.current.stop();
                }
                setScanning(false);
                scannerRef.current = null;
            } catch (err) {
                console.error("Stop scanner error:", err);
                setScanning(false);
            }
        }
    };

    return (
        <div className="space-y-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black mb-2">Attendance Console</h1>
                    <p className="text-slate-400">Scan student passes and manage event entry in real-time.</p>
                </div>
                <div className="flex items-center gap-3">
                    <select
                        value={selectedEvent}
                        onChange={(e) => {
                            setSelectedEvent(e.target.value);
                            fetchAttendance(e.target.value);
                        }}
                        className="bg-white border border-slate-200 rounded-2xl py-3 px-8 text-sm font-bold outline-none focus:ring-2 focus:ring-black/5 appearance-none cursor-pointer"
                    >
                        {events.map(ev => (
                            <option key={ev.id} value={ev.id} className="bg-white">{ev.title}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Scanner Column */}
                <div className="space-y-6">
                    <Card className="p-8 text-center bg-white shadow-2xl shadow-slate-200 border-none relative overflow-hidden group">
                        <div className="absolute inset-0 bg-slate-50/50 opacity-0 group-hover:opacity-100 transition-opacity" />

                        <div className="relative z-10 text-center">
                            <div className="w-full max-w-sm mx-auto mb-10 relative border-[6px] border-slate-50 rounded-[3rem] flex items-center justify-center bg-slate-50/50 overflow-hidden shadow-inner">
                                {scanning ? (
                                    <div id="reader" className="w-full" />
                                ) : (
                                    <div className="py-24 flex flex-col items-center">
                                        <QrCode size={120} className="text-slate-200 mb-6" />
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Scanner Offline</p>
                                        <p className="text-[10px] text-slate-500 mt-3 font-bold">Paste QR via <kbd className="bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">Ctrl+V</kbd></p>
                                    </div>
                                )}

                                {/* Scanning Line Animation (only when active and loading/initially) */}
                                {scanning && (
                                    <motion.div
                                        animate={{ top: ["20%", "80%", "20%"] }}
                                        transition={{ duration: 2, repeat: Infinity }}
                                        className="absolute left-4 right-4 h-1 bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,1)] blur-[2px] z-20 pointer-events-none"
                                    />
                                )}
                            </div>

                            <AnimatePresence>
                                {lastScanned && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className={`mb-8 p-6 rounded-[2.5rem] flex items-center gap-5 shadow-xl ${lastScanned.status === 'success' ? 'bg-emerald-50 border border-emerald-100' : 'bg-rose-50 border border-rose-100'
                                            }`}
                                    >
                                        <div className={`p-3 rounded-2xl ${lastScanned.status === 'success' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200' : 'bg-rose-500 text-white shadow-lg shadow-rose-200'}`}>
                                            {lastScanned.status === 'success' ? <CheckCircle size={22} /> : <XCircle size={22} />}
                                        </div>
                                        <div className="text-left flex-1">
                                            <p className="text-sm font-black text-slate-900 truncate max-w-[120px]">{lastScanned.name}</p>
                                            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">{lastScanned.id}</p>
                                        </div>
                                        <div className={`text-[10px] font-black uppercase tracking-widest ${lastScanned.status === 'success' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                            {lastScanned.status === 'success' ? "Verified" : "Invalid"}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <div className="flex gap-4">
                                {!scanning ? (
                                    <Button variant="black" fullWidth onClick={startScanner} className="py-6 font-black tracking-widest flex items-center justify-center gap-3 shadow-2xl shadow-black/20 text-xs">
                                        <Maximize2 size={18} /> OPEN SCANNER
                                    </Button>
                                ) : (
                                    <Button variant="outline" fullWidth onClick={stopScanner} className="py-6 font-black tracking-widest flex items-center justify-center gap-3 border-rose-200 text-rose-600 hover:bg-rose-50 text-xs">
                                        <XCircle size={18} /> CLOSE SCANNER
                                    </Button>
                                )}
                                <Button variant="outline" className="p-6 rounded-3xl border-slate-200" onClick={() => fetchAttendance(selectedEvent)}>
                                    <RefreshCcw size={20} className="text-slate-400" />
                                </Button>
                            </div>
                        </div>
                    </Card>

                    <Card className="bg-emerald-500/10 border-emerald-500/20">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
                                <Zap size={24} />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Auto-Reward Active</p>
                                <p className="text-sm text-slate-300">100 Bonus Points per check-in.</p>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* List Column */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="p-0 overflow-hidden">
                        <div className="p-6 border-b border-white/5 flex items-center justify-between">
                            <h2 className="font-bold">Recent Check-ins</h2>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                                <input
                                    type="text"
                                    placeholder="Search attendee..."
                                    className="bg-white/5 border border-white/10 rounded-xl py-1.5 pl-9 pr-4 text-xs outline-none focus:ring-1 focus:ring-indigo-500/50"
                                />
                            </div>
                        </div>

                        <div className="divide-y divide-white/5 max-h-[400px] overflow-y-auto">
                            {recentAttendance.length === 0 ? (
                                <div className="p-12 text-center text-slate-500">
                                    No attendees checked in yet for this event.
                                </div>
                            ) : (
                                recentAttendance.map((attendee, idx) => (
                                    <div key={idx} className="p-8 flex items-center justify-between group hover:bg-slate-50 transition-all border-b border-slate-50 last:border-none">
                                        <div className="flex items-center gap-5">
                                            <div className="w-12 h-12 rounded-[1.25rem] bg-black flex items-center justify-center text-[10px] font-black text-white shadow-lg shadow-black/10 transition-transform group-hover:scale-110">
                                                {attendee.name.split(' ').map((n: string) => n[0]).join('')}
                                            </div>
                                            <div>
                                                <p className="font-black text-slate-900 text-sm tracking-tight">{attendee.name}</p>
                                                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mt-0.5">{attendee.id}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-10">
                                            <div className="text-right">
                                                <p className="text-sm font-black text-slate-900">{attendee.time}</p>
                                                <p className="text-[9px] text-slate-300 uppercase tracking-[0.2em] font-black mt-0.5">Checked In</p>
                                            </div>
                                            <div className={`px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-widest bg-emerald-50 text-emerald-600`}>
                                                {attendee.status}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="p-6 bg-white/1 flex items-center justify-between">
                            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">
                                Total Check-ins: {recentAttendance.length}
                            </p>
                            <div className="flex gap-2">
                                <Button variant="outline" className="text-[10px] h-8 px-3 font-black uppercase tracking-widest border-slate-200 hover:bg-slate-50 transition-colors" onClick={exportToCSV}>
                                    Export CSV
                                </Button>
                            </div>
                        </div>
                    </Card>

                    <div className="grid grid-cols-2 gap-8">
                        <Card className="text-center bg-white shadow-xl shadow-slate-200/50 border-none p-10">
                            <p className="text-5xl font-black text-black mb-3 tracking-tighter">{recentAttendance.length}</p>
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">Total Present</p>
                        </Card>
                        <Card className="text-center bg-black shadow-xl shadow-black/20 border-none p-10">
                            <p className="text-5xl font-black text-white mb-3 tracking-tighter uppercase italic">Live</p>
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">Sync Active</p>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}

