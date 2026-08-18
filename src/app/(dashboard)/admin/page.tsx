"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ShieldCheck, Users, Activity, Server, AlertTriangle } from "lucide-react";

export default function AdminDashboardPage() {
    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black tracking-tighter text-slate-900 uppercase">System <span className="text-indigo-600">Root</span></h1>
                    <p className="text-slate-500 text-sm font-bold tracking-tight">Superuser Privileges Active</p>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full text-xs font-black uppercase tracking-widest">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Network Stable
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="p-6 bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 relative overflow-hidden group"
                >
                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform duration-500">
                        <ShieldCheck size={100} />
                    </div>
                    <div className="relative z-10">
                        <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mb-4">
                            <ShieldCheck size={24} />
                        </div>
                        <h3 className="text-lg font-black text-slate-900 mb-1">User Privileges</h3>
                        <p className="text-xs font-bold text-slate-400 mb-6">Manage organizers and participants.</p>
                        <Link href="/admin/users" className="inline-flex items-center justify-center px-4 py-2 bg-black text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-slate-800 transition-colors w-full">
                            Access Control
                        </Link>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="p-6 bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 relative overflow-hidden group"
                >
                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform duration-500">
                        <Server size={100} />
                    </div>
                    <div className="relative z-10">
                        <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-600 mb-4">
                            <Server size={24} />
                        </div>
                        <h3 className="text-lg font-black text-slate-900 mb-1">System Logs</h3>
                        <p className="text-xs font-bold text-slate-400 mb-6">View platform activity and errors.</p>
                        <button disabled className="inline-flex items-center justify-center px-4 py-2 bg-slate-100 text-slate-400 text-[10px] font-black uppercase tracking-widest rounded-xl cursor-not-allowed w-full">
                            Coming Soon
                        </button>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="p-6 bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 relative overflow-hidden group"
                >
                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform duration-500">
                        <Activity size={100} />
                    </div>
                    <div className="relative z-10">
                        <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-600 mb-4">
                            <AlertTriangle size={24} />
                        </div>
                        <h3 className="text-lg font-black text-slate-900 mb-1">Security Alerts</h3>
                        <p className="text-xs font-bold text-slate-400 mb-6">Monitor suspicious authentication.</p>
                        <button disabled className="inline-flex items-center justify-center px-4 py-2 bg-slate-100 text-slate-400 text-[10px] font-black uppercase tracking-widest rounded-xl cursor-not-allowed w-full">
                            No Alerts
                        </button>
                    </div>
                </motion.div>
            </div>

            <div className="p-8 rounded-3xl bg-linear-to-r from-slate-900 to-slate-800 text-white relative overflow-hidden">
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div>
                        <h2 className="text-2xl font-black tracking-tight mb-2">Need to grant access?</h2>
                        <p className="text-slate-400 text-sm font-medium">Navigate to User Management to promote participants to organizers.</p>
                    </div>
                    <Link href="/admin/users" className="px-6 py-3 bg-white text-black text-xs font-black uppercase tracking-widest rounded-xl hover:bg-slate-200 transition-colors shadow-lg shadow-white/10">
                        Manage Users
                    </Link>
                </div>
            </div>
        </div>
    );
}
