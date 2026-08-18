"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
    Users,
    Calendar,
    TrendingUp,
    CheckCircle,
    Plus,
    ArrowUpRight,
    MoreVertical
} from "lucide-react";
import { Card, Button } from "@/components/ui";
import dynamic from 'next/dynamic';

const Line = dynamic(() => import('react-chartjs-2').then((mod) => mod.Line), {
    ssr: false,
    loading: () => <div className="w-full h-full bg-slate-50 animate-pulse rounded-2xl" />
});
const Bar = dynamic(() => import('react-chartjs-2').then((mod) => mod.Bar), {
    ssr: false,
    loading: () => <div className="w-full h-full bg-slate-50 animate-pulse rounded-2xl" />
});

// Registration handled inside the dashboard to avoid large bundle on initial load
const initCharts = async () => {
    const {
        Chart: ChartJS,
        CategoryScale,
        LinearScale,
        PointElement,
        LineElement,
        BarElement,
        Title,
        Tooltip,
        Legend,
        Filler,
    } = await import('chart.js');

    ChartJS.register(
        CategoryScale,
        LinearScale,
        PointElement,
        LineElement,
        BarElement,
        Title,
        Tooltip,
        Legend,
        Filler
    );
};

const stats = [
    { label: "Total Registrations", value: "2,840", icon: Users, color: "text-indigo-400", trend: "+12.5%" },
    { label: "Active Events", value: "8", icon: Calendar, color: "text-cyan-400", trend: "0%" },
    { label: "Attendance Rate", value: "76%", icon: CheckCircle, color: "text-emerald-400", trend: "+4.2%" },
    { label: "Engagement Score", value: "8.4", icon: TrendingUp, color: "text-purple-400", trend: "+0.8" },
];

const chartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
        {
            label: 'Registrations',
            data: [300, 450, 400, 600, 800, 1100],
            borderColor: '#000000',
            backgroundColor: 'rgba(0, 0, 0, 0.02)',
            fill: true,
            tension: 0.4,
            borderWidth: 3,
            pointRadius: 0,
            pointHoverRadius: 6,
        },
    ],
};

const barData = {
    labels: ['Tech', 'Sports', 'Art', 'Music', 'Biz'],
    datasets: [
        {
            label: 'Engagement by Dept',
            data: [65, 45, 55, 40, 70],
            backgroundColor: '#22d3ee',
            borderRadius: 8,
        },
    ],
};

const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { display: false },
        tooltip: {
            backgroundColor: '#ffffff',
            titleColor: '#0f172a',
            bodyColor: '#64748b',
            borderColor: '#e2e8f0',
            borderWidth: 1,
            padding: 12,
            displayColors: false,
            titleFont: { weight: 'bold' as const }
        }
    },
    scales: {
        x: {
            grid: { display: false },
            ticks: {
                color: '#94a3b8',
                font: { size: 10, weight: 'bold' as const }
            }
        },
        y: {
            grid: { color: '#f1f5f9' },
            ticks: {
                color: '#94a3b8',
                font: { size: 10, weight: 'bold' as const }
            },
            border: { display: false }
        },
    },
};

export default function OrganizerDashboard() {
    const [loading, setLoading] = useState(true);
    const [liveStats, setLiveStats] = useState({
        totalRegistrations: 0,
        activeEvents: 0,
        attendanceRate: 0,
        engagementScore: 0
    });
    const [activeEventsList, setActiveEventsList] = useState<any[]>([]);
    const [regTrendData, setRegTrendData] = useState<number[]>([]);

    useEffect(() => {
        initCharts();
        const fetchDashboardData = async () => {
            try {
                const supabase = (await import("@/lib/supabase")).createClient();
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) return;

                // 1. Fetch Organizer's Events
                const { data: events } = await supabase
                    .from('events')
                    .select('id, title, capacity, status, registrations(count)')
                    .eq('organizer_id', user.id);

                if (events) {
                    const eventIds = events.map(e => e.id);
                    const activeCount = events.filter(e => e.status !== 'past').length;

                    // 2. Fetch Total Registrations
                    const totalRegs = events.reduce((acc, curr) => acc + (curr.registrations?.[0]?.count || 0), 0);

                    // 3. Fetch Attendance for rate
                    const { count: attendanceCount } = await supabase
                        .from('attendance')
                        .select('*', { count: 'exact', head: true })
                        .in('event_id', eventIds);

                    // 4. Fetch Feedback for score
                    const { data: feedbacks } = await supabase
                        .from('feedback')
                        .select('rating')
                        .in('event_id', eventIds);

                    const avgRating = feedbacks && feedbacks.length > 0
                        ? (feedbacks.reduce((sum, f) => sum + (f.rating || 0), 0) / feedbacks.length).toFixed(1)
                        : 0;

                    const rate = totalRegs > 0 ? Math.round(((attendanceCount || 0) / totalRegs) * 100) : 0;

                    setLiveStats({
                        totalRegistrations: totalRegs,
                        activeEvents: activeCount,
                        attendanceRate: rate,
                        engagementScore: Number(avgRating)
                    });

                    setActiveEventsList(events.slice(0, 3).map(e => ({
                        title: e.title,
                        reg: e.registrations?.[0]?.count || 0,
                        cap: e.capacity || 100,
                        status: e.status === 'ongoing' ? 'Active' : e.status === 'upcoming' ? 'Upcoming' : 'Past'
                    })));

                    // Mock trend data based on real total for now
                    setRegTrendData([200, 350, totalRegs / 2, totalRegs / 1.5, totalRegs / 1.2, totalRegs]);
                }
            } catch (error) {
                console.error("Dashboard fetch error:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const stats = [
        { label: "Total Registrations", value: liveStats.totalRegistrations.toLocaleString(), icon: Users, color: "text-indigo-400", trend: "+12.5%" },
        { label: "Active Events", value: liveStats.activeEvents.toString(), icon: Calendar, color: "text-cyan-400", trend: "Live" },
        { label: "Attendance Rate", value: `${liveStats.attendanceRate}%`, icon: CheckCircle, color: "text-emerald-400", trend: "+4.2%" },
        { label: "Engagement Score", value: liveStats.engagementScore.toString(), icon: TrendingUp, color: "text-purple-400", trend: "+0.8" },
    ];

    const chartData = {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [
            {
                label: 'Registrations',
                data: regTrendData.length > 0 ? regTrendData : [0, 0, 0, 0, 0, 0],
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                fill: true,
                tension: 0.4,
            },
        ],
    };

    return (
        <div className="space-y-10">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black mb-2">Organizer Hub</h1>
                    <p className="text-slate-400">Manage your events and track performance metrics.</p>
                </div>
                <Link href="/organizer/create">
                    <Button className="flex items-center gap-2 px-6 py-3">
                        <Plus size={20} /> Create New Event
                    </Button>
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                    >
                        <Card className="hover:shadow-2xl hover:shadow-slate-200 transition-all group border-none">
                            <div className="flex items-center justify-between mb-6">
                                <div className={`p-4 rounded-3xl bg-slate-50 text-black group-hover:bg-black group-hover:text-white transition-all duration-300 shadow-sm shadow-slate-100`}>
                                    <stat.icon size={20} className="font-bold" />
                                </div>
                                <span className={`text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-wider ${stat.trend.startsWith('+') || stat.trend === 'Live' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-500'}`}>
                                    {stat.trend}
                                </span>
                            </div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] mb-2">{stat.label}</p>
                            <div className="h-10">
                                {loading ? (
                                    <div className="w-20 h-8 bg-slate-100 animate-pulse rounded-xl" />
                                ) : (
                                    <p className="text-4xl font-black text-black tracking-tighter">{stat.value}</p>
                                )}
                            </div>
                        </Card>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card className="h-96 flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-bold">Registration Overview</h2>
                        <select className="bg-white/5 border border-white/10 rounded-lg px-3 py-1 text-xs text-slate-400 outline-none appearance-none cursor-pointer">
                            <option className="bg-[#0f172a]">Last 6 Months</option>
                            <option className="bg-[#0f172a]">Last Year</option>
                        </select>
                    </div>
                    <div className="flex-1">
                        {!loading && <Line data={chartData} options={options} />}
                    </div>
                </Card>

                <Card className="h-96 flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-bold">Category Engagement</h2>
                        <Button variant="ghost" className="p-1 px-2 text-xs">Details</Button>
                    </div>
                    <div className="flex-1">
                        {!loading && <Bar data={barData} options={options} />}
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <Card className="lg:col-span-2">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-bold">Active Events</h2>
                        <Link href="/organizer/events">
                            <Button variant="outline" className="text-xs">Manage All</Button>
                        </Link>
                    </div>
                    <div className="space-y-4">
                        {loading ? (
                            [1, 2, 3].map(i => (
                                <div key={i} className="h-20 bg-white/5 animate-pulse rounded-2xl" />
                            ))
                        ) : activeEventsList.length === 0 ? (
                            <div className="text-center py-10 text-slate-500">
                                No events found. Create your first event to get started!
                            </div>
                        ) : (
                            activeEventsList.map((event: any, idx: number) => (
                                <div key={idx} className="flex items-center justify-between p-5 rounded-[2.5rem] bg-slate-50/50 border border-slate-100 hover:bg-white hover:border-black/5 hover:shadow-xl hover:shadow-slate-200 transition-all group">
                                    <div className="flex items-center gap-5">
                                        <div className="w-14 h-14 rounded-3xl bg-black flex items-center justify-center text-white shadow-lg shadow-black/10 transition-transform group-hover:scale-105">
                                            <Calendar size={22} />
                                        </div>
                                        <div>
                                            <p className="font-black text-slate-900 group-hover:text-black transition-colors uppercase tracking-tight text-sm">{event.title}</p>
                                            <div className="w-56 h-2 bg-slate-100 rounded-full mt-3 overflow-hidden border border-slate-200/50">
                                                <div
                                                    className="h-full bg-black"
                                                    style={{ width: `${Math.min((event.reg / event.cap) * 100, 100)}%` }}
                                                />
                                            </div>
                                            <p className="text-[9px] text-slate-400 mt-2 uppercase font-black tracking-widest">{event.reg} / {event.cap} REGISTERED</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${event.status === 'Active' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                                            }`}>
                                            {event.status}
                                        </div>
                                        <button className="p-2 text-slate-300 hover:text-black transition-colors">
                                            <MoreVertical size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </Card>

                <Card>
                    <h2 className="text-lg font-bold mb-6">AI Insights</h2>
                    <div className="space-y-6">
                        <div className="p-6 rounded-4xl bg-slate-50 border border-slate-100">
                            <p className="text-xs font-black text-black uppercase tracking-widest mb-3">Demand Forecast</p>
                            <p className="text-xs font-bold text-slate-500 leading-relaxed">
                                {liveStats.totalRegistrations > 100
                                    ? "High demand detected! Your registration velocity is 15% above average. Consider adding a waitlist."
                                    : "Early stages. Maximize reach by sharing your event on student channels."}
                            </p>
                        </div>
                        <div className="p-6 rounded-4xl bg-slate-800 border border-slate-700">
                            <p className="text-xs font-black text-white uppercase tracking-widest mb-3">Participant Sentiment</p>
                            <p className="text-xs font-bold text-slate-400 leading-relaxed">
                                {liveStats.engagementScore >= 4
                                    ? "Overall feedback is Highly Positive. Students particularly appreciate the event coordination."
                                    : "Keep an eye on feedback. Initial ratings suggest students want more interactive sessions."}
                            </p>
                        </div>
                        <Link href="/organizer/analytics" className="w-full">
                            <Button variant="outline" fullWidth className="text-xs mt-2 flex items-center justify-center gap-2">
                                <TrendingUp size={14} /> View AI Report
                            </Button>
                        </Link>
                    </div>
                </Card>
            </div>
        </div>
    );
}
