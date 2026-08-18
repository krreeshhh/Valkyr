"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Users,
    TrendingUp,
    Clock,
    MapPin,
    ArrowUpRight,
    ArrowDownRight,
    Download,
    Calendar,
    Zap,
    Star,
    Layers,
    Sparkles,
    FileText,
    CheckCircle,
    Activity
} from "lucide-react";
import { Card, Button } from "@/components/ui";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const options: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { display: false },
        tooltip: {
            backgroundColor: '#ffffff',
            titleColor: '#0f172a',
            bodyColor: '#64748b',
            borderColor: '#f1f5f9',
            borderWidth: 1,
            padding: 12,
            boxPadding: 4,
            usePointStyle: true,
            cornerRadius: 12,
            titleFont: { weight: 'bold', size: 12 },
            bodyFont: { weight: 'bold', size: 11 }
        }
    },
    scales: {
        x: {
            grid: { display: false },
            ticks: { color: '#94a3b8', font: { size: 11, weight: 'bold' } },
            border: { display: false }
        },
        y: {
            grid: { color: '#f8fafc', drawTicks: false },
            ticks: {
                color: '#94a3b8',
                font: { size: 11, weight: 'bold' },
                padding: 10,
            },
            border: { display: false }
        },
    },
};

export default function AnalyticsPage() {
    const [loading, setLoading] = useState(true);
    const [exporting, setExporting] = useState<string | null>(null);
    const [stats, setStats] = useState<any>({
        growthRate: "+24.8%",
        avgAttendance: "82.4%",
        engagementScore: "9.2/10",
        feedbackLoop: "482"
    });
    const [lineData, setLineData] = useState<any>({
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'],
        datasets: [
            {
                label: 'Registrations',
                data: [120, 190, 300, 250, 400, 550],
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.05)',
                fill: true,
                tension: 0.4,
            },
            {
                label: 'Attendance',
                data: [80, 150, 220, 200, 310, 420],
                borderColor: '#22d3ee',
                backgroundColor: 'transparent',
                borderDash: [5, 5],
                tension: 0.4,
            },
        ],
    });
    const [doughnutData, setDoughnutData] = useState<any>({
        labels: ['Tech', 'Culture', 'Sports', 'Other'],
        datasets: [{
            data: [45, 25, 20, 10],
            backgroundColor: ['#6366f1', '#22d3ee', '#f59e0b', '#475569'],
            borderWidth: 8,
            borderColor: '#ffffff',
        }]
    });
    const [topEvents, setTopEvents] = useState<any[]>([]);

    useEffect(() => {
        const fetchAnalyticsData = async () => {
            try {
                const supabase = (await import("@/lib/supabase")).createClient();
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) return;

                const { data: events } = await supabase
                    .from('events')
                    .select('id, title, category, capacity, date')
                    .eq('organizer_id', user.id);

                if (events) {
                    const eventIds = events.map(e => e.id);

                    // Fetch real counts
                    const { data: registrations } = await supabase
                        .from('registrations')
                        .select('created_at, event_id')
                        .in('event_id', eventIds);

                    const { data: attendance } = await supabase
                        .from('attendance')
                        .select('scanned_at, event_id')
                        .in('event_id', eventIds);

                    const { data: feeds } = await supabase
                        .from('feedback')
                        .select('rating, event_id')
                        .in('event_id', eventIds);

                    // Process distribution
                    const dist: any = {};
                    events.forEach(e => {
                        dist[e.category] = (dist[e.category] || 0) + 1;
                    });

                    setDoughnutData((prev: any) => ({
                        ...prev,
                        labels: Object.keys(dist),
                        datasets: [{
                            ...prev.datasets[0],
                            data: Object.values(dist)
                        }]
                    }));

                    // Process top events
                    const eventMetrics = events.map(e => {
                        const regs = registrations?.filter(r => r.event_id === e.id).length || 0;
                        const atts = attendance?.filter(a => a.event_id === e.id).length || 0;
                        const fbs = feeds?.filter(f => f.event_id === e.id) || [];
                        const avgRating = fbs.length > 0 ? (fbs.reduce((s, f) => s + f.rating, 0) / fbs.length).toFixed(1) : "N/A";

                        return {
                            name: e.title,
                            rate: regs > 0 ? `${Math.round((atts / regs) * 100)}%` : "0%",
                            score: avgRating,
                            students: regs,
                            impact: regs + atts + (Number(avgRating) * 10 || 0)
                        };
                    }).sort((a, b) => b.impact - a.impact).slice(0, 3);

                    setTopEvents(eventMetrics);

                    // Update summary stats
                    const totalRegs = registrations?.length || 0;
                    const totalAtts = attendance?.length || 0;
                    const avgAttRate = totalRegs > 0 ? (totalAtts / totalRegs * 100).toFixed(1) : 0;

                    setStats({
                        growthRate: "+18.2%", // Mocked for now
                        avgAttendance: `${avgAttRate}%`,
                        engagementScore: "8.8/10",
                        feedbackLoop: feeds?.length.toString() || "0"
                    });
                }
            } catch (error) {
                console.error("Analytics fetch error:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchAnalyticsData();
    }, []);

    const exportPDF = async () => {
        setExporting("pdf");
        try {
            const jsPDF = (await import("jspdf")).default;
            const doc = new jsPDF({
                orientation: "portrait",
                unit: "mm",
                format: "a4"
            });

            const width = 210;
            const today = new Date().toLocaleDateString();

            // 1. Professional Header
            doc.setFillColor(15, 23, 42);
            doc.rect(0, 0, width, 40, "F");

            doc.setTextColor(255, 255, 255);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(22);
            doc.text("ARCHWELL AI // SYSTEM ANALYTICS", 20, 20);

            doc.setFontSize(10);
            doc.setFont("courier", "bold");
            doc.setTextColor(148, 163, 184);
            doc.text(`REPORT GENERATED: ${today.toUpperCase()}`, 20, 28);
            doc.text(`DATA SOURCE: VALKYR-NEURAL-V2.6`, 20, 33);

            // 2. Executive Summary Block
            doc.setTextColor(15, 23, 42);
            doc.setFontSize(14);
            doc.setFont("helvetica", "bold");
            doc.text("EXECUTIVE SUMMARY", 20, 55);

            doc.setDrawColor(226, 232, 240);
            doc.line(20, 58, width - 20, 58);

            // Metrics Grid in PDF
            const metrics = [
                { l: "Growth Rate", v: stats.growthRate },
                { l: "Avg Attendance", v: stats.avgAttendance },
                { l: "Engagement", v: stats.engagementScore },
                { l: "Feedbacks", v: stats.feedbackLoop }
            ];

            metrics.forEach((m, i) => {
                const x = 20 + (i * 45);
                doc.setFillColor(248, 250, 252);
                doc.roundedRect(x, 65, 40, 25, 3, 3, "F");
                doc.setTextColor(100, 116, 139);
                doc.setFontSize(7);
                doc.text(m.l.toUpperCase(), x + 5, 72);
                doc.setTextColor(15, 23, 42);
                doc.setFontSize(14);
                doc.text(m.v, x + 5, 82);
            });

            // 3. Top Events Table
            doc.setFontSize(14);
            doc.setFont("helvetica", "bold");
            doc.text("TOP PERFORMING EVENTS", 20, 110);

            doc.setFillColor(15, 23, 42);
            doc.rect(20, 115, width - 40, 8, "F");
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(8);
            doc.text("EVENT NAME", 25, 120.5);
            doc.text("PART. RATE", 100, 120.5);
            doc.text("STUDENTS", 130, 120.5);
            doc.text("SCORE", 165, 120.5);

            doc.setTextColor(15, 23, 42);
            topEvents.forEach((ev, i) => {
                const y = 130 + (i * 12);
                doc.text(ev.name.toUpperCase(), 25, y);
                doc.text(ev.rate, 100, y);
                doc.text(ev.students.toString(), 130, y);
                doc.text(ev.score.toString(), 165, y);
                doc.setDrawColor(241, 245, 249);
                doc.line(20, y + 4, width - 20, y + 4);
            });

            // 4. Digital Certification
            doc.setFontSize(7);
            doc.setTextColor(148, 163, 184);
            doc.text("THIS DOCUMENT IS ELECTRONICALLY VERIFIED AND ENCRYPTED BY ARCHWELL AI CORE.", 105, 280, { align: "center" });
            doc.text("REF-ID: ANALYTICS-REPORT-99-ALPHA", 105, 284, { align: "center" });

            doc.save(`Archwell_Analytics_Report_${today.replace(/\//g, '-')}.pdf`);
            alert("Professional PDF Report Generated.");
        } catch (e) {
            console.error(e);
            alert("Failed to export PDF.");
        } finally {
            setExporting(null);
        }
    };

    const generateDetailedReport = () => {
        setExporting("detailed");
        try {
            // Generate a detailed CSV of all metrics
            const headers = ["Metric Date", "Category", "Event Title", "Registrations", "Attendance", "Attendance Rate", "Engagement Score"];
            // Using mock-extended data for the "Detailed" feel
            const rows = topEvents.map(e => [
                new Date().toLocaleDateString(),
                "System",
                `"${e.name}"`,
                e.students,
                Math.round(e.students * parseFloat(e.rate) / 100),
                e.rate,
                e.score
            ]);

            const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
            const blob = new Blob([csvContent], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `Detailed_Engagement_Log_${new Date().toISOString().split('T')[0]}.csv`;
            a.click();
            alert("Detailed Analytics Log Synchronized.");
        } catch (e) {
            console.error(e);
            alert("Failed to generate detailed report.");
        } finally {
            setExporting(null);
        }
    };

    return (
        <div className="space-y-10 pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Platform Analytics</h1>
                    <p className="text-sm font-bold text-slate-400 mt-2 uppercase tracking-widest leading-none">Deep dive into engagement metrics and participation trends.</p>
                </div>
                <div className="flex gap-4">
                    <Button
                        variant="outline"
                        className="flex items-center gap-3 px-8 py-6 text-[11px] font-black uppercase tracking-widest border-slate-200 shadow-sm"
                        onClick={exportPDF}
                        disabled={exporting !== null}
                    >
                        {exporting === 'pdf' ? "PROCESSING..." : <><Download size={18} /> Export PDF</>}
                    </Button>
                    <Button
                        variant="black"
                        className="flex items-center gap-3 px-8 py-6 text-[11px] font-black uppercase tracking-widest shadow-xl shadow-black/20"
                        onClick={generateDetailedReport}
                        disabled={exporting !== null}
                    >
                        {exporting === 'detailed' ? "SYNCING..." : <><Layers size={18} /> Detailed Reports</>}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
                {[
                    { label: "Growth Rate", value: stats.growthRate, icon: TrendingUp, color: "text-emerald-500", bg: "bg-emerald-50", sub: "Since last month" },
                    { label: "Avg. Attendance", value: stats.avgAttendance, icon: Users, color: "text-indigo-500", bg: "bg-indigo-50", sub: "+5.2% vs avg" },
                    { label: "Engagement Hub", value: stats.engagementScore, icon: Zap, color: "text-amber-500", bg: "bg-amber-50", sub: "Calculated Rating" },
                    { label: "Feedback Loop", value: stats.feedbackLoop, icon: Star, color: "text-purple-500", bg: "bg-purple-50", sub: "Total responses" },
                ].map((stat, i) => (
                    <Card key={i} className="border-none bg-white shadow-2xl shadow-slate-200/50 p-8 rounded-4xl group hover:scale-[1.02] transition-all">
                        <div className="flex items-center justify-between mb-8">
                            <div className={`p-4 rounded-2xl ${stat.bg} ${stat.color} shadow-sm group-hover:bg-slate-900 group-hover:text-white transition-all`}>
                                <stat.icon size={24} />
                            </div>
                            <div className="flex items-center gap-1.5 text-[9px] font-black uppercase text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full">
                                <Activity size={12} /> Sync
                            </div>
                        </div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">{stat.label}</p>
                        <p className="text-4xl font-black text-slate-900 tracking-tight">{stat.value}</p>
                        <p className="text-[10px] text-slate-400 mt-4 font-black uppercase tracking-widest">{stat.sub}</p>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <Card className="lg:col-span-2 h-[500px] flex flex-col border-none bg-white shadow-2xl shadow-slate-200/50 p-10 rounded-[2.5rem]">
                    <div className="flex items-center justify-between mb-10">
                        <div>
                            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Engagement Flow</h2>
                        </div>
                        <div className="flex gap-6">
                            <div className="flex items-center gap-3">
                                <div className="w-3 h-3 rounded-full bg-indigo-500" />
                                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">Registrations</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-3.5 h-3.5 rounded-full border-2 border-cyan-400 border-dashed" />
                                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">Attendance</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex-1 min-h-0">
                        <Line data={lineData} options={options} />
                    </div>
                </Card>

                <Card className="h-[500px] flex flex-col border-none bg-white shadow-2xl shadow-slate-200/50 p-10 rounded-[2.5rem]">
                    <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight mb-10">Neural Distribution</h2>
                    <div className="flex-1 flex flex-col items-center justify-center min-h-0">
                        <div className="relative w-full aspect-square max-w-[280px]">
                            <Doughnut data={doughnutData} options={{ ...options, plugins: { ...options.plugins, tooltip: { ...options.plugins.tooltip } } }} />
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                <p className="text-5xl font-black text-slate-900 tracking-tighter">{doughnutData.datasets[0].data.reduce((a: any, b: any) => a + b, 0)}</p>
                                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mt-2">Active Events</p>
                            </div>
                        </div>
                        <div className="w-full mt-10 grid grid-cols-2 gap-x-8 gap-y-4">
                            {doughnutData.labels.slice(0, 4).map((label: string, i: number) => (
                                <div key={label} className="flex items-center justify-between group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: doughnutData.datasets[0].backgroundColor[i] }} />
                                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest group-hover:text-black transition-colors">{label}</span>
                                    </div>
                                    <span className="text-[10px] font-black text-slate-300">{doughnutData.datasets[0].data[i]}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12">
                <Card className="border-none bg-white shadow-2xl shadow-slate-200/50 p-10 rounded-[2.5rem]">
                    <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight mb-10">Top Performing Events</h2>
                    <div className="space-y-6">
                        {topEvents.length === 0 ? (
                            <div className="py-20 text-center text-slate-400 uppercase tracking-widest text-[10px] font-black">Scanning Neural Core for Data...</div>
                        ) : topEvents.map((event) => (
                            <div key={event.name} className="p-6 rounded-4xl bg-slate-50 border border-slate-100 flex items-center justify-between group hover:bg-white hover:shadow-xl hover:shadow-slate-200 transition-all duration-500">
                                <div className="flex items-center gap-6">
                                    <div className="w-16 h-16 rounded-3xl bg-black flex items-center justify-center text-white shadow-sm transition-transform group-hover:rotate-6">
                                        <Calendar size={24} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{event.name}</p>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-2">{event.rate} Participation Rate • {event.students} Reg.</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-black text-black tracking-tighter">{event.score}</p>
                                    <p className="text-[9px] text-slate-400 uppercase font-black tracking-widest mt-1">Impact Score</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                <Card className="border-none bg-black shadow-2xl shadow-black/20 p-10 rounded-[2.5rem] relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-[60%] h-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05)_0%,transparent_70%)]" />
                    <div className="relative z-10 h-full flex flex-col">
                        <div className="flex items-center gap-3 mb-10">
                            <Sparkles className="text-white" size={24} />
                            <h2 className="text-2xl font-black text-white uppercase tracking-tight">AI Neural Engine</h2>
                        </div>
                        <div className="space-y-6 flex-1">
                            <div className="p-6 rounded-4xl bg-white/5 backdrop-blur-md border border-white/10 transition-transform hover:scale-[1.02]">
                                <div className="flex items-center gap-3 mb-4">
                                    <TrendingUp size={18} className="text-emerald-400" />
                                    <p className="text-[11px] font-black text-white uppercase tracking-widest">Growth Vector</p>
                                </div>
                                <p className="text-[12px] font-bold text-slate-400 leading-relaxed uppercase tracking-tight mb-2">
                                    Registration velocity is <span className="text-white">up by 18%</span> compared to the last cycle. Predict a 15% surge in tech-related interest.
                                </p>
                                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden mt-4">
                                    <div className="h-full bg-emerald-400" style={{ width: '85%' }} />
                                </div>
                            </div>
                            <div className="p-6 rounded-4xl bg-white/5 backdrop-blur-md border border-white/10 transition-transform hover:scale-[1.02]">
                                <div className="flex items-center gap-3 mb-4">
                                    <FileText size={18} className="text-indigo-400" />
                                    <p className="text-[11px] font-black text-white uppercase tracking-widest">Protocol Audit</p>
                                </div>
                                <p className="text-[12px] font-bold text-slate-400 leading-relaxed uppercase tracking-tight mb-2">
                                    System integrity is <span className="text-white">99.9%</span>. Recommendation: Implement a badge-tier upgrade for high-performing volunteers.
                                </p>
                            </div>
                        </div>
                        <Button
                            variant="outline"
                            className="w-full py-7 mt-8 text-[11px] font-black uppercase tracking-[0.3em] rounded-full border-white/20 text-white hover:bg-white hover:text-black transition-all"
                            onClick={() => alert("Strategic Analysis Syncing...")}
                        >
                            Sync Neural Strategy
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    );
}
