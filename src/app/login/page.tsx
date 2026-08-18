"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
    Facebook,
    Twitter,
    Linkedin,
    Instagram,
    Mail,
    Lock,
    ChevronDown,
    Cpu
} from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const supabase = (await import("@/lib/supabase")).createClient();

        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (authError) {
            alert(authError.message);
            setLoading(false);
            return;
        }

        if (authData.user) {
            const { data: profile } = await supabase
                .from("profiles")
                .select("role")
                .eq("id", authData.user.id)
                .single();

            if (profile?.role === "admin") {
                router.push("/admin");
            } else if (profile?.role === "organizer") {
                router.push("/organizer");
            } else {
                router.push("/participant");
            }
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 md:p-10 font-sans selection:bg-indigo-500/30">
            {/* Background Decorative Element */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[20%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/5 blur-[150px] rounded-full" />
                <div className="absolute bottom-[10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 blur-[150px] rounded-full" />
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-[1240px] bg-white rounded-[3rem] overflow-hidden flex flex-col lg:flex-row shadow-[0_50px_100px_-20px_rgba(0,0,0,0.1)] relative z-10 min-h-[850px] border border-slate-100"
            >
                {/* Left Panel: Visual & Navigation */}
                <div className="lg:w-[48%] relative bg-black p-10 flex flex-col justify-between overflow-hidden">
                    {/* Abstract Architectural Background */}
                    <div className="absolute inset-0 opacity-20"
                        style={{ backgroundImage: 'linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
                    <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-indigo-500/20 blur-[150px] rounded-full" />
                    <div className="absolute bottom-[-20%] right-[-20%] w-[80%] h-[80%] bg-blue-500/20 blur-[150px] rounded-full" />

                    {/* Content Layers */}
                    <div className="relative z-10 flex items-center justify-between">
                        <span className="text-white/90 text-xs font-bold tracking-[0.2em] uppercase px-2 py-1 border border-white/20 rounded-full bg-white/5 backdrop-blur-md">System Preview v2.6</span>
                    </div>

                    <div className="relative z-10 flex flex-col gap-6">
                        <h1 className="text-6xl font-black text-white tracking-tighter leading-[0.9] uppercase">
                            <span className="text-transparent bg-clip-text bg-linear-to-r from-indigo-400 to-cyan-400">Valkyr</span>
                        </h1>
                        <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-md">
                            The definitive operating system for campus event orchestration. Seamless, verified, and autonomous.
                        </p>
                    </div>

                    <div className="relative z-10 flex items-center justify-between p-6 bg-white/5 backdrop-blur-xl border border-white/10 rounded-4xl">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-indigo-500 to-black flex items-center justify-center shadow-lg shadow-indigo-500/20">
                                <Cpu className="text-white w-6 h-6" />
                            </div>
                            <div className="text-white">
                                <p className="text-sm font-black tracking-wide uppercase mb-1">Valkyr</p>
                                <p className="text-[10px] text-white/50 font-bold uppercase tracking-wider">Status: Online</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Panel: Login Form */}
                <div className="lg:w-[52%] bg-white p-12 lg:p-20 flex flex-col justify-center relative">
                    <div className="absolute top-10 right-10 flex items-center gap-3">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Language</span>
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-100 text-xs font-bold text-slate-600 cursor-pointer hover:bg-slate-50 transition-all">
                            <span>EN</span> <ChevronDown size={12} />
                        </div>
                    </div>

                    <div className="w-full max-w-[400px] mx-auto">
                        <div className="mb-12">
                            <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-black/10">
                                <span className="text-white text-xl font-bold italic">A</span>
                            </div>
                            <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-3">Welcome Back</h2>
                            <p className="text-slate-500 text-sm font-medium">Enter your credentials to access the neural core.</p>
                        </div>

                        <form onSubmit={handleLogin} className="space-y-6">
                            <div className="space-y-4">
                                <div className="group">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1 mb-2 block">System Identifier</label>
                                    <div className="relative">
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full py-4 px-6 rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all text-sm font-bold text-slate-900 placeholder:text-slate-300"
                                            required
                                        />
                                        <Mail className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                    </div>
                                </div>
                                <div className="group">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1 mb-2 block">Access Cipher</label>
                                    <div className="relative">
                                        <input
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="w-full py-4 px-6 rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all text-sm font-bold text-slate-900 placeholder:text-slate-300"
                                            required
                                        />
                                        <Lock className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-between items-center">
                                <label className="flex items-center gap-2 cursor-pointer group">
                                    <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-black focus:ring-0 cursor-pointer" />
                                    <span className="text-xs font-bold text-slate-400 group-hover:text-slate-600 transition-colors">Remember Node</span>
                                </label>
                                <Link href="#" className="text-xs font-bold text-indigo-600 hover:text-black transition-colors">Key Recovery?</Link>
                            </div>

                            <Button
                                type="submit"
                                fullWidth
                                disabled={loading}
                                className="py-7 bg-black hover:bg-slate-900 text-white rounded-2xl shadow-xl shadow-black/10 text-xs font-black uppercase tracking-[0.2em] transition-all active:scale-[0.98] mt-4"
                            >
                                {loading ? "Authenticating..." : "Initialize Session"}
                            </Button>
                        </form>

                        <div className="mt-10 pt-10 border-t border-slate-100/50 text-center">
                            <p className="text-xs font-medium text-slate-400">
                                New to Archwell? <Link href="/register" className="text-black font-bold hover:underline underline-offset-4">Register Uplink</Link>
                            </p>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
