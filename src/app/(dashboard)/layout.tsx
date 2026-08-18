"use client";

import { createClient } from "@/lib/supabase";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    // Default role based on path for initial render
    const initialRole = pathname.startsWith("/admin") ? "admin" :
        (pathname.startsWith("/organizer") ? "organizer" : "participant");

    const [userRole, setUserRole] = useState<"admin" | "organizer" | "participant">(initialRole);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(false);

    useEffect(() => {
        const fetchUserRole = async () => {
            const supabase = createClient();

            // Get current user
            const { data: { user } } = await supabase.auth.getUser();

            if (user) {
                // Fetch profile role, but if they are an admin, we want to prioritize that
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('role')
                    .eq('id', user.id)
                    .single();

                if (profile?.role) {
                    setUserRole(profile.role as "admin" | "organizer" | "participant");
                }
            }
        };

        fetchUserRole();
    }, []);

    return (
        <div className="flex h-screen bg-slate-50 text-slate-900 relative overflow-hidden">
            {/* Liquid Mesh Background Nodes with Fluid Motion */}
            <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
                <style>{`
                    @keyframes liquid-wobble {
                        0%, 100% { transform: translate(0, 0) scale(1); }
                        33% { transform: translate(2%, 4%) scale(1.05); }
                        66% { transform: translate(-3%, 2%) scale(0.95); }
                    }
                    .liquid-animate { animation: liquid-wobble 20s infinite ease-in-out; }
                `}</style>
                <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-indigo-500/15 blur-[150px] rounded-full liquid-animate" />
                <div className="absolute bottom-[-10%] right-[-5%] w-[50%] h-[50%] bg-blue-500/15 blur-[130px] rounded-full liquid-animate" style={{ animationDelay: '-5s' }} />
                <div className="absolute top-[20%] right-[10%] w-[40%] h-[40%] bg-fuchsia-400/10 blur-[120px] rounded-full liquid-animate" style={{ animationDelay: '-10s' }} />
                <div className="absolute bottom-[20%] left-[15%] w-[35%] h-[35%] bg-emerald-400/10 blur-[100px] rounded-full liquid-animate" style={{ animationDelay: '-15s' }} />
                <div className="absolute inset-0 bg-size-[60px_60px] opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)' }} />
            </div>

            <Sidebar
                role={userRole}
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
                isCollapsed={isCollapsed}
                onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
            />
            <div className={cn(
                "flex-1 flex flex-col min-w-0 relative z-10 transition-all duration-300",
                isCollapsed ? "lg:pl-24" : "lg:pl-72"
            )}>
                <Header onMenuClick={() => setIsSidebarOpen(true)} />
                <main className="flex-1 p-4 md:p-8 overflow-y-auto custom-scrollbar">
                    {children}
                </main>
            </div>
        </div>
    );
}
