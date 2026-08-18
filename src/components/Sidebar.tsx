"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Calendar,
    Users,
    BarChart3,
    Award,
    MessageSquare,
    Settings,
    LogOut,
    Ticket,
    ClipboardList,
    Map,
    Bot,
    ChevronLeft,
    ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const organizerLinks = [
    { name: "Dashboard", href: "/organizer", icon: LayoutDashboard },
    { name: "Browse Events", href: "/organizer/browse", icon: Calendar },
    { name: "Create Event", href: "/organizer/create", icon: Calendar },
    { name: "Manage Events", href: "/organizer/events", icon: ClipboardList },
    { name: "Attendees", href: "/organizer/attendees", icon: Users },
    { name: "Analytics", href: "/organizer/analytics", icon: BarChart3 },
    { name: "Volunteers", href: "/organizer/volunteers", icon: Users },
    { name: "Feedback", href: "/organizer/feedback", icon: MessageSquare },
];

const participantLinks = [
    { name: "Dashboard", href: "/participant", icon: LayoutDashboard },
    { name: "Browse Events", href: "/participant/browse", icon: Calendar },
    { name: "My Events", href: "/participant/my-events", icon: Ticket },
    { name: "Leaderboard", href: "/participant/leaderboard", icon: Award },
];

const adminLinks = [
    { name: "Root Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "User Management", href: "/admin/users", icon: Users },
    { name: "Browse Events", href: "/admin/browse", icon: Calendar },
    { name: "Create Event", href: "/organizer/create", icon: Calendar },
    { name: "Manage Events", href: "/organizer/events", icon: ClipboardList },
    { name: "Attendees", href: "/organizer/attendees", icon: Users },
    { name: "Analytics", href: "/organizer/analytics", icon: BarChart3 },
    { name: "Volunteers", href: "/organizer/volunteers", icon: Users },
    { name: "Feedback", href: "/organizer/feedback", icon: MessageSquare },
];

const sharedLinks = [
    { name: "Valkyr Bot", href: "/chatbot", icon: Bot },
    { name: "Campus Map", href: "/map", icon: Map },
    { name: "Profile", href: "/profile", icon: Settings },
];

interface SidebarProps {
    role?: "organizer" | "participant" | "admin";
    isOpen?: boolean;
    onClose?: () => void;
    isCollapsed?: boolean;
    onToggleCollapse?: () => void;
}

export default function Sidebar({
    role = "participant",
    isOpen,
    onClose,
    isCollapsed = false,
    onToggleCollapse
}: SidebarProps) {
    const pathname = usePathname();
    let links = participantLinks;
    if (role === "organizer") links = organizerLinks;
    if (role === "admin") links = adminLinks;

    return (
        <>
            {/* Mobile Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 lg:hidden"
                    />
                )}
            </AnimatePresence>

            <div className={cn(
                "fixed inset-y-0 left-0 arch-sidebar shadow-2xl shadow-slate-200/50 flex flex-col z-50 transition-all duration-300 lg:translate-x-0 h-screen",
                isOpen ? "translate-x-0" : "-translate-x-full",
                isCollapsed ? "w-24 p-4 items-center" : "w-72 p-8"
            )}>
                {/* Collapse Toggle Button */}
                <button
                    onClick={onToggleCollapse}
                    className="absolute -right-3 top-24 w-6 h-6 bg-white border border-slate-200 rounded-full hidden lg:flex items-center justify-center shadow-md hover:scale-110 active:scale-90 transition-all z-50"
                >
                    {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                </button>

                <div className={cn(
                    "flex items-center mb-12",
                    isCollapsed ? "justify-center" : "justify-between"
                )}>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl flex items-center justify-center overflow-hidden relative shrink-0">
                            <img
                                src="/Valkyr.png"
                                alt="Valkyr Logo"
                                width={100}
                                height={100}
                                className="object-contain"
                                onClick={() => window.location.href = "/"}
                            />
                        </div>
                        {!isCollapsed && (
                            <a href="/" className="text-xl font-black tracking-tighter text-black truncate">Valkyr</a>
                        )}
                    </div>
                </div>

                <nav className={cn(
                    "flex-1 space-y-1.5 overflow-y-auto custom-scrollbar pr-2 w-full",
                    isCollapsed && "pr-0"
                )}>
                    {!isCollapsed && (
                        <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] px-4 mb-4">Main Menu</p>
                    )}
                    {links.map((link) => {
                        const isActive = pathname === link.href;
                        return (
                            <Link key={link.href} href={link.href}>
                                <div className={cn(
                                    "flex items-center arch-button-capsule transition-all duration-300 group",
                                    isCollapsed ? "justify-center px-0 py-4 w-full" : "gap-3 px-5 py-3.5",
                                    isActive
                                        ? "active-glass shadow-xl"
                                        : "text-slate-400 hover:text-black hover:bg-slate-50/50"
                                )}>
                                    <link.icon size={20} className={cn(
                                        "transition-colors shrink-0",
                                        isActive ? "text-black" : "group-hover:text-black"
                                    )} />
                                    {!isCollapsed && (
                                        <>
                                            <span className="font-extrabold text-base tracking-tight truncate">{link.name}</span>
                                            {isActive && (
                                                <motion.div
                                                    initial={{ opacity: 0, x: -10 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    className="ml-auto flex items-center gap-2"
                                                >
                                                    <div className="w-5 h-5 rounded-lg overflow-hidden bg-black/5 p-0.5 border border-black/10">
                                                        <img src="/Valkyr.png" alt="Mini Logo" className="w-full h-full object-contain" />
                                                    </div>
                                                </motion.div>
                                            )}
                                        </>
                                    )}
                                </div>
                            </Link>
                        );
                    })}

                    <div className={cn("pt-8", isCollapsed && "pt-4")}>
                        {!isCollapsed && (
                            <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] px-4 mb-4">Community</p>
                        )}
                        {sharedLinks.map((link) => {
                            const isActive = pathname === link.href;
                            return (
                                <Link key={link.href} href={link.href}>
                                    <div className={cn(
                                        "flex items-center transition-all duration-300 group arch-button-capsule",
                                        isCollapsed ? "justify-center px-0 py-4 w-full" : "gap-3 px-5 py-3.5",
                                        isActive
                                            ? "bg-black text-white shadow-xl shadow-black/10"
                                            : "text-slate-400 hover:text-black hover:bg-slate-50"
                                    )}>
                                        <link.icon size={18} className={cn(
                                            "transition-colors shrink-0",
                                            isActive ? "text-white" : "group-hover:text-black"
                                        )} />
                                        {!isCollapsed && (
                                            <span className="font-bold text-[13px] tracking-tight truncate">{link.name}</span>
                                        )}
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </nav>

                <div className={cn(
                    "mt-auto pt-8 border-t border-slate-100 w-full",
                    isCollapsed && "pt-4"
                )}>
                    <button
                        onClick={async () => {
                            const { createClient } = await import("@/lib/supabase");
                            const supabase = createClient();
                            await supabase.auth.signOut();
                            window.location.href = "/login";
                        }}
                        className={cn(
                            "flex items-center arch-button-capsule text-slate-400 hover:text-rose-500 hover:bg-rose-50/50 transition-all duration-300",
                            isCollapsed ? "justify-center px-0 py-4 w-full" : "gap-3 px-5 py-3.5"
                        )}
                    >
                        <LogOut size={18} className="shrink-0" />
                        {!isCollapsed && (
                            <span className="font-bold text-[13px] tracking-tight truncate">Logout</span>
                        )}
                    </button>
                </div>
            </div>
        </>
    );
}
