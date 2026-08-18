"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    User as UserIcon,
    Mail,
    Shield,
    Award,
    Bell,
    Settings,
    Edit2,
    Lock,
    LogOut,
    ChevronRight,
    Save,
    X,
    Loader2,
    Upload
} from "lucide-react";
import { useRef } from "react";
import { Card, Button } from "@/components/ui";
import { createClient } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [formData, setFormData] = useState({ fullName: "", avatarUrl: "" });
    const [regCount, setRegCount] = useState(0);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [activeTab, setActiveTab] = useState("preferences");
    const fileInputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            router.push("/login");
            return;
        }

        // Fetch Profile
        const { data: prof } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .single();

        // Fetch Registration Count
        const { count } = await supabase
            .from("registrations")
            .select("*", { count: "exact", head: true })
            .eq("user_id", user.id);

        if (prof) {
            setProfile(prof);
            setFormData({
                fullName: prof.full_name || "",
                avatarUrl: prof.avatar_url || ""
            });
        }
        setRegCount(count || 0);
        setLoading(false);
    };

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("Not authenticated");

            const fileExt = file.name.split('.').pop();
            const fileName = `${user.id}-${Math.random()}.${fileExt}`;
            const filePath = `avatars/${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from('Valkyr')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('Valkyr')
                .getPublicUrl(filePath);

            setFormData((prev: any) => ({ ...prev, avatarUrl: publicUrl }));

            // If they aren't in editing mode, update the profile immediately
            if (!editing) {
                const { error: updateError } = await supabase
                    .from('profiles')
                    .update({ avatar_url: publicUrl })
                    .eq('id', user.id);

                if (updateError) throw updateError;
                setProfile((prev: any) => ({ ...prev, avatar_url: publicUrl }));
            }
        } catch (error: any) {
            alert("Error uploading avatar: " + error.message);
        } finally {
            setUploading(false);
        }
    };

    const handleUpdateProfile = async () => {
        setSaving(true);
        const { error } = await supabase
            .from("profiles")
            .update({
                full_name: formData.fullName,
                avatar_url: formData.avatarUrl
            })
            .eq("id", profile.id);

        if (error) {
            alert(error.message);
        } else {
            setProfile({ ...profile, full_name: formData.fullName, avatar_url: formData.avatarUrl });
            setEditing(false);
        }
        setSaving(false);
    };

    const handleDeactivate = async () => {
        if (confirm("Are you sure? This will permanently delete your account and all data.")) {
            const { error } = await supabase.from('profiles').delete().eq('id', profile.id);
            if (!error) {
                await supabase.auth.signOut();
                router.push("/login");
            }
        }
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push("/login");
    };

    if (loading) {
        return (
            <div className="h-[60vh] flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-10">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-black">Account Settings</h1>
                {!editing ? (
                    <Button variant="outline" onClick={() => setEditing(true)} className="flex items-center gap-2">
                        <Edit2 size={16} /> Edit Profile
                    </Button>
                ) : (
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => setEditing(false)} className="flex items-center gap-2 border-rose-500/20 text-rose-400">
                            <X size={16} /> Cancel
                        </Button>
                        <Button onClick={handleUpdateProfile} disabled={saving} className="flex items-center gap-2">
                            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                            Save Changes
                        </Button>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Profile Card */}
                <div className="md:col-span-1 space-y-6">
                    <Card className="text-center p-8">
                        <div className="relative w-32 h-32 mx-auto mb-6">
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleAvatarUpload}
                                className="hidden"
                                accept="image/*"
                            />
                            <div className="w-full h-full rounded-[2.5rem] bg-linear-to-br from-indigo-500 to-purple-500 flex items-center justify-center border-4 border-[#0f172a] shadow-2xl relative z-10 overflow-hidden">
                                {uploading ? (
                                    <Loader2 className="w-8 h-8 text-white animate-spin" />
                                ) : (formData.avatarUrl || profile?.avatar_url) ? (
                                    <img src={formData.avatarUrl || profile?.avatar_url} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <UserIcon size={60} className="text-white" />
                                )}

                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center text-white"
                                >
                                    <Upload size={24} />
                                </button>
                            </div>
                            <div className="absolute inset-0 bg-indigo-500/20 blur-2xl rounded-full" />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute bottom-0 right-0 w-10 h-10 rounded-2xl bg-slate-800 border border-white/10 flex items-center justify-center text-white shadow-lg z-20 hover:bg-slate-700 transition-colors"
                            >
                                <Edit2 size={16} />
                            </button>
                        </div>

                        {editing ? (
                            <div className="space-y-4 mb-6">
                                <input
                                    type="text"
                                    value={formData.fullName}
                                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-4 text-center text-sm outline-none focus:ring-2 focus:ring-indigo-500/50"
                                    placeholder="Full Name"
                                />
                            </div>
                        ) : (
                            <>
                                <h2 className="text-xl font-bold">{profile?.full_name || "New User"}</h2>
                                <p className="text-sm text-slate-500 mb-6">{profile?.email}</p>
                            </>
                        )}

                        <div className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-black uppercase tracking-widest">
                            <Shield size={14} /> {profile?.role || "Participant"}
                        </div>
                    </Card>

                    <Card className="p-0 overflow-hidden">
                        <div className="p-4 border-b border-white/5 bg-white/2">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Quick Stats</p>
                        </div>
                        <div className="divide-y divide-white/5">
                            <div className="p-4 flex items-center justify-between">
                                <span className="text-xs text-slate-400">Total Points</span>
                                <span className="text-sm font-bold text-indigo-400">{profile?.points || 0}</span>
                            </div>
                            <div className="p-4 flex items-center justify-between">
                                <span className="text-xs text-slate-400">Registrations</span>
                                <span className="text-sm font-bold text-cyan-400">{regCount}</span>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Settings Links */}
                <div className="md:col-span-2 space-y-6">
                    <Card className="space-y-2 p-4">
                        <h3 className="text-lg font-bold px-4 pt-2 mb-4">Preferences</h3>
                        {[
                            { label: "Notification Settings", sub: "Email and push alerts", icon: Bell },
                            { label: "Security & Privacy", sub: "Password and 2FA", icon: Lock },
                            { label: "Points & Rewards", sub: "Earn history and redemption", icon: Award },
                            { label: "Platform Language", sub: "English (US)", icon: Settings },
                        ].map((item) => (
                            <button
                                key={item.label}
                                onClick={() => setActiveTab(item.label.toLowerCase().replace(/ & /g, "-"))}
                                className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all group ${activeTab === item.label.toLowerCase().replace(/ & /g, "-") ? "bg-white/5 border border-white/10" : "hover:bg-white/5"}`}
                            >
                                <div className="flex items-center gap-4 text-left">
                                    <div className={`w-10 h-10 rounded-xl border border-white/5 flex items-center justify-center transition-all ${activeTab === item.label.toLowerCase().replace(/ & /g, "-") ? "bg-indigo-500 text-white" : "bg-white/5 text-slate-400 group-hover:text-indigo-400 group-hover:bg-indigo-500/10"}`}>
                                        <item.icon size={18} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold">{item.label}</p>
                                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{item.sub}</p>
                                    </div>
                                </div>
                                <ChevronRight size={18} className="text-slate-600 group-hover:text-white transition-colors" />
                            </button>
                        ))}
                    </Card>

                    <Card className="p-8 border-rose-500/10 bg-rose-500/5">
                        <h3 className="text-lg font-bold text-rose-400 mb-4">Danger Zone</h3>
                        <p className="text-xs text-slate-500 mb-6 leading-relaxed">
                            Deleting your account will remove all your event history, points, and digital certificates permanently.
                        </p>
                        <div className="flex gap-3">
                            <Button variant="ghost" onClick={handleDeactivate} className="text-rose-400 hover:bg-rose-500/10 border border-rose-500/20 px-6 py-2">Deactivate Account</Button>
                            <Button variant="ghost" onClick={handleLogout} className="text-slate-500 hover:text-white flex items-center gap-2">
                                <LogOut size={16} /> Logout
                            </Button>
                        </div>
                    </Card>
                </div>
            </div>
        </div >
    );
}
