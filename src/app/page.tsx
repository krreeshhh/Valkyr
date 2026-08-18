"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { Calendar, Shield, Zap, Award, ArrowRight, Sparkles, CheckCircle, Smartphone, Menu, X } from "lucide-react";
import { Button } from "@/components/ui";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();
  const { scrollYProgress } = useScroll();
  const navOpacity = useTransform(scrollYProgress, [0, 0.1], [0.95, 1]);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 overflow-hidden selection:bg-black selection:text-white font-sans">
      {/* Subtle Background */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-slate-200/30 blur-[150px] rounded-full" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-slate-100/40 blur-[150px] rounded-full" />
        {/* Subtle Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,.02)_1px,transparent_1px)] bg-[size:50px_50px]" />
      </div>

      {/* Premium Navbar */}
      <motion.nav
        style={{ opacity: navOpacity }}
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="flex items-center justify-between h-16 backdrop-blur-2xl bg-white/80 border border-slate-200 rounded-full mt-6 px-8 shadow-lg shadow-slate-200/50">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative">
                <div className="relative w-8 h-8 rounded-xl flex items-center justify-center transform group-hover:scale-110 transition-transform">
                  <Image src="/Valkyr.png" alt="Logo" width={32} height={32} />
                </div>
              </div>
              <span className="text-lg font-black tracking-tight">Valkyr</span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-6 text-xs font-bold uppercase tracking-widest">
              <Link href="#features" className="text-slate-500 hover:text-black transition-colors">Features</Link>
              <Link href="#ai" className="text-slate-500 hover:text-black transition-colors">AI Engine</Link>
            </div>

            {/* CTA Button */}
            <div className="hidden md:flex items-center gap-4">
              <Link href="/login" className="text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-black transition-colors">
                Sign In
              </Link>
              <Link href="/register">
                <button className="px-5 py-2 bg-black rounded-full text-xs font-black uppercase tracking-widest text-white hover:scale-105 transition-transform flex items-center gap-2">
                  Get Started
                  <ArrowRight className="w-3 h-3" />
                </button>
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-500 hover:text-black transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden mt-4 mx-6 backdrop-blur-2xl bg-white/95 border border-slate-200 rounded-3xl p-6 shadow-xl"
          >
            <div className="flex flex-col gap-4">
              <Link href="#features" className="text-slate-500 hover:text-black transition-colors py-2 text-xs font-bold uppercase tracking-widest">Features</Link>
              <Link href="#ai" className="text-slate-500 hover:text-black transition-colors py-2 text-xs font-bold uppercase tracking-widest">AI Engine</Link>
              <div className="h-px bg-slate-200 my-2" />
              <Link href="/login" className="text-slate-500 hover:text-black transition-colors py-2 text-xs font-bold uppercase tracking-widest">Sign In</Link>
              <Link href="/register">
                <button className="w-full px-6 py-3 bg-black rounded-full text-xs font-black uppercase tracking-widest text-white">
                  Get Started
                </button>
              </Link>
            </div>
          </motion.div>
        )}
      </motion.nav>

      {/* Hero Section */}
      <section className="relative z-10 pt-44 pb-32 px-6 max-w-[1400px] mx-auto min-h-[90vh] flex flex-col justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 mb-6"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-black opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-black"></span>
            </span>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">Powered by AI</span>
          </motion.div>

          {/* Main Heading */}
          <h1 className="text-6xl md:text-8xl lg:text-[140px] font-black tracking-tighter mb-8 leading-[0.9] uppercase">
            <span className="text-slate-900 block">
              Campus Events
            </span>
            <span className="text-slate-200 block">Reimagined</span>
          </h1>

          {/* Subheading */}
          <p className="text-sm md:text-xl text-slate-500 max-w-4xl mx-auto mb-12 leading-relaxed font-bold uppercase tracking-widest">
            The next-generation platform for unified campus events, intelligent scheduling, and seamless student engagement.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-16">
            <Link href="/register">
              <button className="px-10 py-5 bg-black rounded-full text-sm font-black uppercase tracking-[0.2em] text-white hover:scale-105 transition-transform flex items-center gap-3 shadow-2xl shadow-black/10">
                Get Started Free
                <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
          </div>

          {/* Hero Image/Preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="relative max-w-5xl mx-auto group"
          >
            <div className="relative bg-white border border-slate-200 rounded-4xl p-3 shadow-2xl shadow-slate-200/50">
              <div className="relative aspect-video rounded-3xl overflow-hidden border border-slate-100">
                <Image
                  src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=2070&auto=format&fit=crop"
                  alt="Platform Preview"
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1200px) 100vw, 1200px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-white/90">Live Dashboard</span>
                  </div>
                  <h3 className="text-lg font-black text-white uppercase tracking-tight">Real-time Event Management</h3>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Stats Section 
      <section className="relative z-10 py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white border border-slate-200 rounded-4xl p-10 shadow-2xl shadow-slate-200/50">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { value: "10K+", label: "Active Students" },
                { value: "500+", label: "Events Hosted" },
                { value: "99.9%", label: "Uptime" },
                { value: "24/7", label: "AI Support" }
              ].map((stat, i) => (
                <div key={i} className="text-center group cursor-default">
                  <div className="text-3xl md:text-4xl font-black text-slate-900 mb-1 group-hover:scale-110 transition-transform">
                    {stat.value}
                  </div>
                  <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section> */}

      {/* Features Section */}
      <section id="features" className="relative z-10 py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-black tracking-tight mb-3">
                <span className="text-slate-900">
                  Built for the Future
                </span>
              </h2>
              <p className="text-xs text-slate-500 max-w-xl mx-auto font-bold uppercase tracking-wide">
                Powerful features designed to transform campus event management
              </p>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: <Calendar className="w-5 h-5" />,
                title: "Smart Scheduling",
                description: "AI-powered event scheduling that adapts to student availability and preferences"
              },
              {
                icon: <Shield className="w-5 h-5" />,
                title: "Secure Access",
                description: "QR-based authentication with blockchain-verified attendance tracking"
              },
              {
                icon: <Award className="w-5 h-5" />,
                title: "Gamification",
                description: "Earn badges, climb leaderboards, and unlock exclusive rewards"
              }
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group relative"
              >
                <div className="relative bg-white border border-slate-200 rounded-4xl p-8 hover:shadow-xl hover:shadow-slate-200/50 transition-all">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-sm">
                    <div className="text-black">
                      {feature.icon}
                    </div>
                  </div>
                  <h3 className="text-lg font-black mb-3 uppercase tracking-tight">{feature.title}</h3>
                  <p className="text-slate-500 leading-relaxed text-xs font-bold">{feature.description}</p>
                  <div className="mt-4 flex items-center gap-2 text-black font-black text-[10px] uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                    Learn more <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Section */}
      <section id="ai" className="relative z-10 py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white border border-slate-200 rounded-4xl p-10 lg:p-16 overflow-hidden shadow-2xl shadow-slate-200/50">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 mb-6">
                  <Sparkles className="w-3 h-3 text-black" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">AI-Powered Intelligence</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-black tracking-tight mb-6 leading-tight">
                  Intelligent by Design
                </h2>
                <div className="space-y-3 mb-8">
                  {[
                    "Predictive event recommendations",
                    "Automated resource allocation",
                    "Real-time sentiment analysis",
                    "Smart capacity management"
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3 group">
                      <CheckCircle className="w-4 h-4 text-black group-hover:scale-125 transition-transform" />
                      <span className="text-xs text-slate-600 font-bold group-hover:text-black transition-colors">{item}</span>
                    </div>
                  ))}
                </div>
                <button onClick={() => router.push("/auth/login")} className="px-6 py-3 rounded-full bg-black text-white text-xs font-black uppercase tracking-widest hover:scale-105 transition-transform">
                  Explore AI Features
                </button>
              </div>
              <div className="relative">
                <div className="relative aspect-square rounded-3xl overflow-hidden border border-slate-200">
                  <Image
                    src="https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=2070&auto=format&fit=crop"
                    alt="AI Visualization"
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                </div>
                <div className="absolute -bottom-4 -right-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-xl">
                  <div className="text-3xl font-black text-slate-900">98.4%</div>
                  <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Accuracy Rate</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 py-16 px-6 border-t border-slate-200">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center">
                  <img src="/Valkyr.png" alt="Valkyr Logo" width={100} height={100} className="object-contain" />
                </div>
                <span className="text-lg font-black">Valkyr</span>
              </div>
              <p className="text-slate-500 max-w-sm leading-relaxed text-xs font-bold">
                Transforming campus event management with AI-powered intelligence and seamless student engagement.
              </p>
            </div>
            <div>
              <h4 className="font-black text-[10px] uppercase tracking-widest mb-4">Product</h4>
              <div className="flex flex-col gap-2 text-slate-500">
                <Link href="#" className="hover:text-black transition-colors text-xs font-bold">Features</Link>
                <Link href="#" className="hover:text-black transition-colors text-xs font-bold">Pricing</Link>
                <Link href="#" className="hover:text-black transition-colors text-xs font-bold">API</Link>
              </div>
            </div>
            <div>
              <h4 className="font-black text-[10px] uppercase tracking-widest mb-4">Company</h4>
              <div className="flex flex-col gap-2 text-slate-500">
                <Link href="#" className="hover:text-black transition-colors text-xs font-bold">About</Link>
                <Link href="#" className="hover:text-black transition-colors text-xs font-bold">Blog</Link>
                <Link href="#" className="hover:text-black transition-colors text-xs font-bold">Careers</Link>
              </div>
            </div>
          </div>
          <div className="pt-6 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">© 2026 Valkyr. All rights reserved.</p>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">All systems operational</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}