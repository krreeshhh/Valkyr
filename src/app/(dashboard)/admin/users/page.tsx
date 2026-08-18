"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase";
import { motion } from "framer-motion";
import {
    Search,
    MoreHorizontal,
    ShieldCheck,
    User,
    ShieldAlert,
    CheckCircle2,
    XCircle,
    Loader2
} from "lucide-react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";

interface Profile {
    id: string;
    full_name: string;
    email: string;
    role: "participant" | "organizer" | "admin";
    updated_at: string;
}

export default function UserManagementPage() {
    const [users, setUsers] = useState<Profile[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    // Initialize Supabase client
    const supabase = createClient();

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            // Cast data to Profile[] assuming schema matches
            setUsers((data as any[])?.map(user => ({
                ...user,
                // If role is missing, default to participant
                role: user.role || 'participant'
            })) || []);
        } catch (error) {
            console.error("Error fetching users:", error);
            alert("Failed to load users. Ensure RLS policies allow Admin access.");
        } finally {
            setLoading(false);
        }
    };

    const toggleRole = async (userId: string, currentRole: string) => {
        if (currentRole === 'admin') {
            alert("Cannot modify Root Administrator privileges.");
            return;
        }

        const newRole = currentRole === 'organizer' ? 'participant' : 'organizer';
        setActionLoading(userId);

        try {
            const { error } = await supabase
                .from('profiles')
                .update({ role: newRole })
                .eq('id', userId);

            if (error) throw error;

            // Optimistic update
            setUsers(users.map(u => u.id === userId ? { ...u, role: newRole as any } : u));

        } catch (error) {
            console.error("Error updating role:", error);
            alert("Failed to update role. Check your permissions.");
        } finally {
            setActionLoading(null);
        }
    };

    const filteredUsers = users.filter(user =>
        (user.full_name?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
        (user.id?.toLowerCase() || "").includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black tracking-tight text-slate-900">User Management</h1>
                    <p className="text-slate-500 text-sm font-medium">Manage permissions and access levels for the network.</p>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-black/5"
                    />
                </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100">
                                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Identity</th>
                                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Current Role</th>
                                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Status</th>
                                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={4} className="p-12 text-center text-slate-400">
                                        <div className="flex flex-col items-center gap-2">
                                            <Loader2 className="animate-spin" />
                                            <span className="text-xs font-bold">Loading Network Nodes...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="p-12 text-center text-slate-400 font-medium text-sm">No users found matching query.</td>
                                </tr>
                            ) : (
                                filteredUsers.map((user) => (
                                    <motion.tr
                                        key={user.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="group hover:bg-slate-50/50 transition-colors"
                                    >
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold border border-slate-200">
                                                    {(user.full_name?.[0] || "U").toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-900">{user.full_name || "Unknown User"}</p>
                                                    <p className="text-[10px] font-mono text-slate-400">{user.id.slice(0, 8)}...</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wide border ${user.role === 'admin'
                                                ? "bg-purple-100 text-purple-600 border-purple-200"
                                                : user.role === 'organizer'
                                                    ? "bg-indigo-100 text-indigo-600 border-indigo-200"
                                                    : "bg-slate-100 text-slate-500 border-slate-200"
                                                }`}>
                                                {user.role === 'admin' && <ShieldAlert size={12} />}
                                                {user.role === 'organizer' && <ShieldCheck size={12} />}
                                                {user.role === 'participant' && <User size={12} />}
                                                {user.role || 'participant'}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                                <span className="text-xs font-bold text-slate-500">Active</span>
                                            </div>
                                        </td>
                                        <td className="p-4 text-right">
                                            {user.role !== 'admin' && (
                                                <button
                                                    onClick={() => toggleRole(user.id, user.role || 'participant')}
                                                    disabled={actionLoading === user.id}
                                                    className={cn(
                                                        "h-10 px-6 text-[11px] font-extrabold uppercase tracking-widest rounded-full transition-all duration-300 flex items-center gap-2 ml-auto shrink-0",
                                                        user.role === 'organizer'
                                                            ? "bg-rose-50/40 backdrop-blur-md border border-rose-200/50 text-rose-600 shadow-lg shadow-rose-500/5 hover:bg-rose-100/60 hover:scale-[1.02] active:scale-[0.98]"
                                                            : "bg-black text-white shadow-xl shadow-black/20 hover:bg-slate-800 hover:scale-[1.02] active:scale-[0.98]"
                                                    )}
                                                >
                                                    {actionLoading === user.id ? (
                                                        <Loader2 size={14} className="animate-spin" />
                                                    ) : user.role === 'organizer' ? (
                                                        <>
                                                            <XCircle size={14} />
                                                            Revoke Access
                                                        </>
                                                    ) : (
                                                        <>
                                                            <CheckCircle2 size={14} />
                                                            Grant Organizer
                                                        </>
                                                    )}
                                                </button>
                                            )}
                                        </td>
                                    </motion.tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
