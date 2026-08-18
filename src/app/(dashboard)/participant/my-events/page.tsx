"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Ticket,
    History,
    MapPin,
    Calendar,
    Clock,
    MoreVertical,
    Download,
    AlertCircle,
    X,
    QrCode as QrIcon
} from "lucide-react";
import { Card, Button } from "@/components/ui";
import { CertificateGenerator } from "@/components/CertificateGenerator";
import { FeedbackModal } from "@/components/FeedbackModal";
import QRCode from "qrcode";

export default function MyEventsPage() {
    const [events, setEvents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
    const [selectedCertificate, setSelectedCertificate] = useState<any | null>(null);
    const [feedbackModal, setFeedbackModal] = useState<{ isOpen: boolean; eventId: string; eventTitle: string }>({
        isOpen: false,
        eventId: "",
        eventTitle: ""
    });
    const [ticketModal, setTicketModal] = useState<{ isOpen: boolean; event: any | null }>({
        isOpen: false,
        event: null
    });
    const [userProfile, setUserProfile] = useState<any>(null);
    const [downloading, setDownloading] = useState<string | null>(null);

    useEffect(() => {
        const fetchMyEvents = async () => {
            try {
                const supabase = (await import("@/lib/supabase")).createClient();
                const { data: { user } } = await supabase.auth.getUser();

                if (!user) {
                    setLoading(false);
                    return;
                }

                const { data: profile } = await supabase
                    .from('profiles')
                    .select('full_name, email')
                    .eq('id', user.id)
                    .single();

                if (profile) setUserProfile({ ...profile, id: user.id });

                const { data, error } = await supabase
                    .from('registrations')
                    .select(`
                        id,
                        status,
                        events (
                            id,
                            title,
                            date,
                            time,
                            venue,
                            poster_url,
                            profiles:organizer_id ( full_name )
                        )
                    `)
                    .eq('user_id', user.id);

                if (error) throw error;

                if (data) {
                    const formattedEvents = data.map((reg: any) => {
                        const event = reg.events;
                        const eventDate = new Date(event.date);
                        const isPast = eventDate < new Date();
                        const org = Array.isArray(event.profiles) ? event.profiles[0] : event.profiles;

                        return {
                            id: event.id,
                            title: event.title,
                            date: new Date(event.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
                            rawDate: eventDate,
                            time: event.time || "TBA",
                            venue: event.venue || "TBA",
                            status: isPast ? "Completed" : "Upcoming",
                            image: event.poster_url || "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=2070&auto=format&fit=crop",
                            registrationStatus: reg.status,
                            organizerName: org?.full_name || "Event Lead",
                            participantName: profile?.full_name || "Valkyr Participant"
                        };
                    });
                    setEvents(formattedEvents);
                }
            } catch (error) {
                console.error("Error fetching events:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchMyEvents();
    }, []);

    const downloadWalletPass = async (event: any) => {
        setDownloading(event.id);
        try {
            const jsPDF = (await import("jspdf")).default;
            const doc = new jsPDF({
                orientation: "landscape",
                unit: "mm",
                format: [160, 80]
            });

            const width = 160;
            const height = 80;

            doc.setFillColor(255, 255, 255);
            doc.rect(0, 0, width, height, "F");

            doc.setFillColor(245, 245, 245);
            doc.rect(0, 0, 55, height, "F");

            try {
                doc.addImage(event.image, 'JPEG', 0, 0, 55, height, undefined, 'FAST');
            } catch (e) {
                doc.setFillColor(0, 0, 0);
                doc.rect(0, 0, 55, height, "F");
                doc.setTextColor(255, 255, 255);
                doc.setFontSize(8);
                doc.text("EVENT IMAGE", 27.5, height / 2, { align: "center" });
            }

            doc.setTextColor(0, 0, 0);
            doc.setFont("helvetica", "bold");
            doc.setFillColor(0, 0, 0);
            doc.roundedRect(65, 10, 25, 6, 3, 3, "F");
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(7);
            doc.text("UPCOMING", 77.5, 14, { align: "center" });

            doc.setTextColor(15, 23, 42);
            doc.setFontSize(22);
            doc.setFont("helvetica", "bold");
            doc.text(event.title.toUpperCase(), 65, 28);

            doc.setFontSize(10);
            doc.setFont("helvetica", "normal");
            doc.setTextColor(100, 116, 139);
            doc.setDrawColor(241, 245, 249);
            doc.line(65, 34, width - 15, 34);

            doc.setTextColor(0, 0, 0);
            doc.setFont("helvetica", "bold");
            doc.text("DATE", 65, 45);
            doc.setFont("helvetica", "normal");
            doc.setTextColor(71, 85, 105);
            doc.text(event.date, 65, 52);

            doc.setTextColor(0, 0, 0);
            doc.setFont("helvetica", "bold");
            doc.text("LOCATION", 100, 45);
            doc.setFont("helvetica", "normal");
            doc.setTextColor(71, 85, 105);
            doc.text(event.venue, 100, 52);

            const qrCanvas = document.createElement('canvas');
            const QRCodeLib = (await import("qrcode")).default;
            await QRCodeLib.toCanvas(qrCanvas, JSON.stringify({
                event: event.title,
                name: event.participantName,
                id: userProfile?.id,
                email: userProfile?.email
            }), { margin: 1, width: 200 });

            doc.addImage(qrCanvas.toDataURL("image/png"), 'PNG', width - 40, 45, 30, 30);
            doc.setFontSize(6);
            doc.setTextColor(203, 213, 225);
            doc.text("SCAN TO ADMIT", width - 25, 78, { align: "center" });

            doc.setTextColor(241, 245, 249);
            doc.setFontSize(24);
            doc.setFont("helvetica", "bold");
            doc.text("PURE VALKYR", width - 5, height / 2 + 10, { angle: 90 });

            doc.save(`Ticket-${event.title.replace(/\s+/g, '-')}.pdf`);
        } catch (error) {
            console.error(error);
            alert("Failed to generate professional pass");
        } finally {
            setDownloading(null);
        }
    };

    const filtered = events.filter(e => tab === 'upcoming' ? e.status === 'Upcoming' : e.status === 'Completed');

    return (
        <div className="max-w-6xl mx-auto space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black mb-2">My Pass Wallet</h1>
                    <p className="text-slate-400">Manage your active registrations and event history.</p>
                </div>
                <div className="flex p-1.5 bg-white border border-slate-200 rounded-full shadow-sm">
                    <button
                        onClick={() => setTab("upcoming")}
                        className={`px-8 py-2.5 rounded-full text-[11px] font-black uppercase tracking-widest transition-all ${tab === 'upcoming' ? "bg-black text-white shadow-xl shadow-black/20" : "text-slate-400 hover:text-black"}`}
                    >
                        Upcoming
                    </button>
                    <button
                        onClick={() => setTab("past")}
                        className={`px-8 py-2.5 rounded-full text-[11px] font-black uppercase tracking-widest transition-all ${tab === 'past' ? "bg-black text-white shadow-xl shadow-black/20" : "text-slate-400 hover:text-black"}`}
                    >
                        History
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={tab}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 10 }}
                            className="space-y-6"
                        >
                            {filtered.length > 0 ? filtered.map((event) => (
                                <Card key={event.id} className="p-0 overflow-hidden flex flex-col md:flex-row group border-none bg-white shadow-xl shadow-slate-200/50 hover:shadow-2xl transition-all">
                                    <div className="w-full md:w-56 h-56 md:h-auto overflow-hidden shrink-0">
                                        <img src={event.image} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                                    </div>
                                    <div className="flex-1 p-8 flex flex-col">
                                        <div className="flex justify-between items-start mb-6">
                                            <div>
                                                <span className={`text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1.5 rounded-full mb-3 inline-block shadow-sm ${event.status === 'Upcoming' ? 'bg-black text-white' : 'bg-emerald-50 text-emerald-600'}`}>
                                                    {event.status}
                                                </span>
                                                <h3 className="text-2xl font-black group-hover:text-black transition-colors uppercase tracking-tight">{event.title}</h3>
                                            </div>
                                            <button className="p-2 text-slate-300 hover:text-black transition-colors">
                                                <MoreVertical size={20} />
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 mb-8 mt-auto pt-6 border-t border-slate-50">
                                            <div className="flex items-center gap-3 text-slate-500 text-[13px] font-bold">
                                                <Calendar size={16} className="text-black" />
                                                <span>{event.date}</span>
                                            </div>
                                            <div className="flex items-center gap-3 text-slate-500 text-[13px] font-bold">
                                                <MapPin size={16} className="text-black" />
                                                <span className="truncate">{event.venue}</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            {event.status === 'Upcoming' ? (
                                                <>
                                                    <Button
                                                        variant="black"
                                                        className="flex-1 py-5 text-[10px] font-black uppercase tracking-widest shadow-xl shadow-black/10 transition-transform active:scale-95"
                                                        onClick={() => setTicketModal({ isOpen: true, event })}
                                                    >
                                                        VIEW TICKET
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        className="flex-1 py-5 text-[10px] font-black uppercase tracking-widest border-slate-200 shadow-sm"
                                                        disabled={downloading === event.id}
                                                        onClick={() => downloadWalletPass(event)}
                                                    >
                                                        {downloading === event.id ? "SYNCING..." : "ADD TO WALLET"}
                                                    </Button>
                                                </>
                                            ) : (
                                                <>
                                                    <Button variant="black" className="flex-1 py-5 text-[10px] font-black uppercase tracking-widest" onClick={() => setSelectedCertificate(event)}>CLAIM CERTIFICATE</Button>
                                                    <Button
                                                        variant="outline"
                                                        className="flex-1 py-5 text-[10px] font-black uppercase tracking-widest border-slate-200"
                                                        onClick={() => setFeedbackModal({ isOpen: true, eventId: event.id, eventTitle: event.title })}
                                                    >
                                                        SHARE FEEDBACK
                                                    </Button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </Card>
                            )) : (
                                <div className="py-24 flex flex-col items-center justify-center text-center">
                                    <div className="w-24 h-24 rounded-full bg-slate-50 flex items-center justify-center text-slate-200 mb-8 border-2 border-slate-100 border-dashed transition-transform hover:scale-110">
                                        <Ticket size={48} />
                                    </div>
                                    <h3 className="text-xl font-black mb-2 uppercase tracking-tight">No {tab} items found</h3>
                                    <p className="text-[11px] font-black text-slate-400 max-w-[200px] uppercase tracking-widest">You haven&apos;t registered for any {tab} events yet.</p>
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>

                <div className="space-y-8">
                    {selectedCertificate ? (
                        <div className="space-y-4">
                            <CertificateGenerator
                                participantName={selectedCertificate.participantName}
                                eventName={selectedCertificate.title}
                                date={selectedCertificate.date}
                                organizerName={selectedCertificate.organizerName}
                            />
                            <Button variant="ghost" fullWidth onClick={() => setSelectedCertificate(null)} className="text-xs text-slate-500">
                                Back to Wallet
                            </Button>
                        </div>
                    ) : (
                        <Card className="p-10 border-none bg-white shadow-xl shadow-slate-200/50 flex flex-col items-center text-center">
                            <div className="w-20 h-20 rounded-3xl bg-black flex items-center justify-center text-white mb-8 shadow-2xl shadow-black/20 transition-transform hover:rotate-12">
                                <AlertCircle size={36} />
                            </div>
                            <h3 className="text-xl font-black mb-3 uppercase tracking-tight">Pro Tip</h3>
                            <p className="text-[11px] font-bold text-slate-400 leading-relaxed mb-8 uppercase tracking-widest">
                                Check into events 15m early to earn <span className="text-black">Bonus Early Bird Points</span>.
                            </p>
                            <div className="w-full">
                                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between shadow-inner">
                                    <span className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em]">Strategy Mode</span>
                                    <span className="text-[9px] font-black uppercase text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">Live</span>
                                </div>
                            </div>
                        </Card>
                    )}

                    <Card className="border-none shadow-xl shadow-slate-200/50 p-8 bg-white">
                        <h3 className="text-sm font-black uppercase tracking-widest text-slate-900 mb-8 border-b border-slate-50 pb-4">Upcoming Reminders</h3>
                        <div className="space-y-4">
                            {filtered
                                .filter(e => e.status === 'Upcoming')
                                .sort((a, b) => a.rawDate.getTime() - b.rawDate.getTime())
                                .slice(0, 3)
                                .map((event, index) => (
                                    <div key={`reminder-${event.id}`} className="flex gap-5 group items-center">
                                        <div className={`shrink-0 w-12 h-12 rounded-xl ${index % 2 === 0 ? 'bg-black' : 'bg-slate-200'} flex items-center justify-center shadow-lg transition-transform group-hover:scale-110`} />
                                        <div>
                                            <p className="text-sm font-black text-slate-900 group-hover:text-black transition-colors">{event.title}</p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                                                {new Date(event.rawDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })} • {event.time}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            {filtered.filter(e => e.status === 'Upcoming').length === 0 && (
                                <p className="text-xs text-slate-500 text-center py-4">No upcoming events scheduled.</p>
                            )}
                        </div>
                    </Card>
                </div>
            </div>

            <FeedbackModal
                isOpen={feedbackModal.isOpen}
                onClose={() => setFeedbackModal({ ...feedbackModal, isOpen: false })}
                eventId={feedbackModal.eventId}
                eventTitle={feedbackModal.eventTitle}
            />

            <AnimatePresence>
                {ticketModal.isOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md transition-all">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 30 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 30 }}
                            className="w-full max-w-sm bg-white rounded-[3rem] overflow-hidden shadow-2xl relative"
                        >
                            <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                                <h3 className="font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
                                    <QrIcon size={20} className="text-black" />
                                    Access Pass
                                </h3>
                                <button onClick={() => setTicketModal({ isOpen: false, event: null })} className="p-3 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-all">
                                    <X size={20} className="text-slate-400" />
                                </button>
                            </div>

                            <div className="p-10 text-center bg-slate-50/50">
                                <div className="p-6 bg-white rounded-[2.5rem] inline-block mb-10 shadow-2xl shadow-black/5 ring-1 ring-black/5">
                                    <TicketQRCode value={JSON.stringify({
                                        name: userProfile?.full_name,
                                        id: userProfile?.id,
                                        email: userProfile?.email
                                    })} />
                                </div>
                                <h4 className="text-2xl font-black text-slate-900 mb-2 uppercase tracking-tight">{ticketModal.event?.title}</h4>
                                <p className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em] mb-10">ID: {userProfile?.id?.slice(0, 8)}</p>

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-5 rounded-3xl bg-white border border-slate-100 shadow-sm transition-transform hover:scale-[1.02]">
                                        <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Location</span>
                                        <span className="text-[11px] font-black uppercase text-slate-900 truncate max-w-[150px]">{ticketModal.event?.venue}</span>
                                    </div>
                                    <div className="flex items-center justify-between p-5 rounded-3xl bg-white border border-slate-100 shadow-sm transition-transform hover:scale-[1.02]">
                                        <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Time</span>
                                        <span className="text-[11px] font-black uppercase text-slate-900">{ticketModal.event?.date} • {ticketModal.event?.time}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="p-8 bg-white text-center">
                                <Button fullWidth variant="black" className="py-5 text-[10px] font-black uppercase tracking-widest shadow-xl shadow-black/10" onClick={() => setTicketModal({ isOpen: false, event: null })}>CLOSE</Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

function TicketQRCode({ value }: { value: string }) {
    const [src, setSrc] = useState("");
    useEffect(() => {
        QRCode.toDataURL(value, { margin: 1, width: 220 }).then(setSrc);
    }, [value]);
    return src ? <img src={src} alt="Ticket QR" className="w-48 h-48" /> : <div className="w-48 h-48 bg-slate-100 flex items-center justify-center rounded-2xl"><Loader className="animate-spin text-slate-400" /></div>;
}

const Loader = ({ className, size = 24 }: { className?: string, size?: number }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
);
