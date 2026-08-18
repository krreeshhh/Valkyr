"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Bell, Search, User, LogOut, Settings, Menu, MapPin, Calendar, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

// Helper to get role label
const getRoleLabel = (role: string) => {
    if (role === 'participant') return 'Student';
    if (role === 'organizer') return 'Organizer';
    if (role === 'admin') return 'Administrator';
    return role || 'Guest';
};

interface HeaderProps {
    onMenuClick?: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
    const router = useRouter();
    const [profile, setProfile] = useState<any>(null);
    const [notificationCount, setNotificationCount] = useState(0);
    const [showMenu, setShowMenu] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState<{
        events: any[];
        venues: any[];
        tasks: any[];
    }>({ events: [], venues: [], tasks: [] });
    const [showSearchResults, setShowSearchResults] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLDivElement>(null);

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setShowMenu(false);
            }
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setShowSearchResults(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        const searchEvents = async () => {
            if (searchQuery.length < 2) {
                setSearchResults({ events: [], venues: [], tasks: [] });
                setShowSearchResults(false);
                return;
            }

            setIsSearching(true);
            setShowSearchResults(true);

            try {
                const supabase = (await import("@/lib/supabase")).createClient();

                // Search events
                const { data: events, error: eventsError } = await supabase
                    .from('events')
                    .select('id, title, venue, date, poster_url, description')
                    .or(`title.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%`)
                    .limit(5);

                if (eventsError) throw eventsError;

                // Get unique venues from events
                const { data: venueEvents, error: venuesError } = await supabase
                    .from('events')
                    .select('id, title, venue, date, poster_url')
                    .ilike('venue', `%${searchQuery}%`)
                    .limit(5);

                if (venuesError) throw venuesError;

                // Search volunteer tasks
                const { data: tasks, error: tasksError } = await supabase
                    .from('volunteers')
                    .select(`
                        id,
                        task,
                        events (id, title, date)
                    `)
                    .ilike('task', `%${searchQuery}%`)
                    .limit(5);

                if (tasksError) throw tasksError;

                // Organize results by category
                const categorizedResults = {
                    events: events || [],
                    venues: venueEvents || [],
                    tasks: tasks || []
                };

                setSearchResults(categorizedResults as any);
            } catch (error) {
                console.error("Search error:", error);
                setSearchResults({ events: [], venues: [], tasks: [] } as any);
            } finally {
                setIsSearching(false);
            }
        };

        const debounce = setTimeout(searchEvents, 300);
        return () => clearTimeout(debounce);
    }, [searchQuery]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const supabase = (await import("@/lib/supabase")).createClient();
                const { data: { user } } = await supabase.auth.getUser();

                if (user) {
                    // Fetch profile
                    const { data: profileData } = await supabase
                        .from('profiles')
                        .select('*')
                        .eq('id', user.id)
                        .single();

                    if (profileData) setProfile(profileData);

                    // Fetch unread notifications count
                    const { count } = await supabase
                        .from('notifications')
                        .select('*', { count: 'exact', head: true })
                        .eq('user_id', user.id)
                        .eq('read', false);

                    setNotificationCount(count || 0);
                }
            } catch (error) {
                console.error("Error fetching header data:", error);
            }
        };

        fetchData();
    }, []);

    const handleLogout = async () => {
        try {
            const supabase = (await import("@/lib/supabase")).createClient();
            await supabase.auth.signOut();
            router.push("/login");
        } catch (error) {
            console.error("Error signing out:", error);
        }
    };

    return (
        <header className="h-20 flex items-center justify-between px-4 md:px-8 bg-transparent sticky top-0 z-40">
            <div className="flex items-center gap-4 flex-1 max-w-xl">
                <button
                    onClick={onMenuClick}
                    className="p-2.5 rounded-xl bg-white/40 backdrop-blur-md border border-white/40 text-slate-500 hover:text-black lg:hidden shrink-0 shadow-sm"
                >
                    <Menu size={20} />
                </button>
                <div className="relative group flex-1 hidden sm:block" ref={searchRef}>
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-black transition-colors" size={18} />
                    <input
                        type="text"
                        placeholder="Search events, venues, tasks..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onFocus={() => searchQuery.length >= 2 && setShowSearchResults(true)}
                        className="w-full bg-white/40 backdrop-blur-xl border border-white/40 rounded-full py-2.5 pl-14 pr-6 focus:outline-none focus:ring-2 focus:ring-black/5 transition-all text-sm text-slate-900 shadow-sm"
                    />

                    {/* Search Results Dropdown */}
                    <AnimatePresence>
                        {showSearchResults && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="absolute top-full mt-2 w-full bg-white/60 backdrop-blur-2xl border border-white/50 rounded-3xl shadow-2xl overflow-hidden z-50"
                            >
                                {isSearching ? (
                                    <div className="p-8 text-center text-slate-400">
                                        <Loader2 className="animate-spin mx-auto mb-2" size={20} />
                                        <p className="text-xs font-bold">Searching...</p>
                                    </div>
                                ) : (!searchResults.events?.length && !searchResults.venues?.length && !searchResults.tasks?.length) ? (
                                    <div className="p-8 text-center text-slate-400">
                                        <p className="text-xs font-bold">No results found</p>
                                        <p className="text-[10px] mt-1">Try different keywords</p>
                                    </div>
                                ) : (
                                    <div className="max-h-96 overflow-y-auto">
                                        {/* Events Section */}
                                        {searchResults.events?.length > 0 && (
                                            <div>
                                                <div className="px-4 py-2 bg-slate-50 border-b border-slate-100">
                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Events</p>
                                                </div>
                                                {searchResults.events.map((event: any) => {
                                                    const basePath = profile?.role === 'admin' ? '/admin' : profile?.role === 'organizer' ? '/organizer' : '/participant';
                                                    return (
                                                        <Link
                                                            key={`event-${event.id}`}
                                                            href={`${basePath}/browse?event=${event.id}`}
                                                            onClick={() => {
                                                                setShowSearchResults(false);
                                                                setSearchQuery("");
                                                            }}
                                                            className="block p-4 hover:bg-slate-50 transition-colors border-b border-slate-100"
                                                        >
                                                            <div className="flex items-start gap-3">
                                                                {event.poster_url && (
                                                                    <img
                                                                        src={event.poster_url}
                                                                        alt={event.title}
                                                                        className="w-12 h-12 rounded-xl object-cover"
                                                                    />
                                                                )}
                                                                <div className="flex-1 min-w-0">
                                                                    <h4 className="text-sm font-black text-slate-900 truncate">{event.title}</h4>
                                                                    <div className="flex items-center gap-3 mt-1 text-[10px] font-bold text-slate-400">
                                                                        {event.venue && (
                                                                            <span className="flex items-center gap-1">
                                                                                <MapPin size={10} />
                                                                                {event.venue}
                                                                            </span>
                                                                        )}
                                                                        {event.date && (
                                                                            <span className="flex items-center gap-1">
                                                                                <Calendar size={10} />
                                                                                {new Date(event.date).toLocaleDateString()}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </Link>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        {/* Venues Section */}
                                        {searchResults.venues?.length > 0 && (
                                            <div>
                                                <div className="px-4 py-2 bg-indigo-50 border-b border-indigo-100">
                                                    <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Venues</p>
                                                </div>
                                                {searchResults.venues.map((event: any) => {
                                                    const basePath = profile?.role === 'admin' ? '/admin' : profile?.role === 'organizer' ? '/organizer' : '/participant';
                                                    return (
                                                        <Link
                                                            key={`venue-${event.id}`}
                                                            href={`${basePath}/browse?venue=${encodeURIComponent(event.venue)}`}
                                                            onClick={() => {
                                                                setShowSearchResults(false);
                                                                setSearchQuery("");
                                                            }}
                                                            className="block p-4 hover:bg-indigo-50/50 transition-colors border-b border-slate-100"
                                                        >
                                                            <div className="flex items-start gap-3">
                                                                <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center">
                                                                    <MapPin size={20} className="text-indigo-600" />
                                                                </div>
                                                                <div className="flex-1 min-w-0">
                                                                    <h4 className="text-sm font-black text-slate-900 truncate">{event.venue}</h4>
                                                                    <p className="text-[10px] font-bold text-slate-400 mt-1">
                                                                        Event: {event.title}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </Link>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        {/* Tasks Section */}
                                        {searchResults.tasks?.length > 0 && (
                                            <div>
                                                <div className="px-4 py-2 bg-emerald-50 border-b border-emerald-100">
                                                    <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Volunteer Tasks</p>
                                                </div>
                                                {searchResults.tasks.map((task: any) => (
                                                    <Link
                                                        key={`task-${task.id}`}
                                                        href={`/organizer/volunteers?task=${task.id}`}
                                                        onClick={() => {
                                                            setShowSearchResults(false);
                                                            setSearchQuery("");
                                                        }}
                                                        className="block p-4 hover:bg-emerald-50/50 transition-colors border-b border-slate-100 last:border-0"
                                                    >
                                                        <div className="flex items-start gap-3">
                                                            <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                                                                <User size={20} className="text-emerald-600" />
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <h4 className="text-sm font-black text-slate-900 truncate">{task.task}</h4>
                                                                <p className="text-[10px] font-bold text-slate-400 mt-1">
                                                                    {task.events?.title || 'General Task'}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </Link>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            <div className="flex items-center gap-3 md:gap-6">
                <Link href="/notifications">
                    <button className="p-2.5 rounded-xl bg-white/40 backdrop-blur-md border border-white/40 text-slate-500 hover:text-black hover:bg-white/60 transition-all relative shadow-sm">
                        <Bell size={20} />
                        {notificationCount > 0 && (
                            <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-slate-50"></span>
                        )}
                    </button>
                </Link>

                <div className="relative" ref={menuRef}>
                    <button
                        onClick={() => setShowMenu(!showMenu)}
                        className="flex items-center gap-3 pl-4 md:pl-6 border-l border-slate-200 transition-opacity hover:opacity-80"
                    >
                        <div className="text-right hidden md:block">
                            <p className="text-sm font-black text-slate-900 tracking-tight">{profile?.full_name || "Guest User"}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{getRoleLabel(profile?.role)}</p>
                        </div>
                        <div className="w-10 h-10 rounded-2xl bg-black flex items-center justify-center border border-black shadow-xl shadow-black/10 cursor-pointer overflow-hidden transition-transform active:scale-90">
                            {profile?.avatar_url ? (
                                <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                                <User className="text-white" size={18} />
                            )}
                        </div>
                    </button>

                    {/* Dropdown Menu */}
                    <AnimatePresence>
                        {showMenu && (
                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                className="absolute right-0 top-full mt-4 w-60 bg-white/60 backdrop-blur-2xl border border-white/50 rounded-3xl shadow-2xl py-3 z-50 overflow-hidden"
                            >
                                <div className="px-5 py-4 border-b border-slate-100 sm:hidden">
                                    <p className="text-sm font-black text-slate-900">{profile?.full_name || "Guest User"}</p>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase">{getRoleLabel(profile?.role)}</p>
                                </div>
                                <Link href="/profile" onClick={() => setShowMenu(false)} className="flex items-center gap-3 px-5 py-3 text-[13px] font-bold text-slate-500 hover:text-black hover:bg-slate-50 transition-colors">
                                    <User size={16} /> My Profile
                                </Link>
                                <Link href="/profile" onClick={() => setShowMenu(false)} className="flex items-center gap-3 px-5 py-3 text-[13px] font-bold text-slate-500 hover:text-black hover:bg-slate-50 transition-colors">
                                    <Settings size={16} /> Settings
                                </Link>
                                <div className="h-px bg-slate-100 my-2" />
                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center gap-3 px-5 py-3 text-[13px] font-bold text-rose-500 hover:bg-rose-50 transition-colors text-left"
                                >
                                    <LogOut size={16} /> Sign Out
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </header>
    );
}
