"use client";

import { useState, useRef, useEffect, useCallback, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Send,
    Bot,
    User,
    Loader2,
    Calendar,
    Sparkles,
    Info
} from "lucide-react";
import { Card, Button } from "@/components/ui";

type Message = {
    role: "bot" | "user";
    content: string;
};

// Memoized message component to prevent unnecessary re-renders
const MessageBubble = memo(({ msg, index, totalMessages }: { msg: Message; index: number; totalMessages: number }) => {
    // Only animate the last 3 messages for better performance
    const shouldAnimate = index >= totalMessages - 3;

    const content = (
        <div className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex gap-4 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-10 h-10 rounded-2xl flex-shrink-0 flex items-center justify-center shadow-sm ${msg.role === 'user' ? 'bg-black' : 'bg-white border border-slate-100'
                    }`}>
                    {msg.role === 'user' ? <User size={18} className="text-white" /> : <Bot size={18} className="text-indigo-500" />}
                </div>
                <div className={`p-6 rounded-4xl text-sm font-bold leading-relaxed shadow-sm ${msg.role === 'user'
                    ? 'bg-black text-white rounded-tr-none'
                    : 'bg-slate-50 border border-slate-100 rounded-tl-none text-slate-900 px-6'
                    }`}>
                    {msg.content}
                </div>
            </div>
        </div>
    );

    if (shouldAnimate) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
            >
                {content}
            </motion.div>
        );
    }

    return <div>{content}</div>;
});

MessageBubble.displayName = 'MessageBubble';

export default function ChatbotPage() {
    const [messages, setMessages] = useState<Message[]>([
        { role: "bot", content: "Hi! I'm your Valkyr Assistant. How can I help you today?" }
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userMessage = input.trim();
        setInput("");
        setMessages(prev => [...prev, { role: "user", content: userMessage }]);
        setLoading(true);

        try {
            const res = await fetch("/api/chatbot", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: userMessage,
                    history: messages.slice(-5) // Only send last 5 messages for context
                }),
            });
            const data = await res.json();
            setMessages(prev => [...prev, { role: "bot", content: data.response }]);
        } catch (error) {
            setMessages(prev => [...prev, { role: "bot", content: "Sorry, I'm having trouble connecting right now. Please try again later." }]);
        } finally {
            setLoading(false);
        }
    }, [input, loading, messages]);

    const handleSuggestionClick = useCallback((action: string) => {
        setInput(action);
    }, []);

    return (
        <div className="max-w-4xl mx-auto h-[calc(100vh-12rem)] flex flex-col gap-6">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-6">
                    <div className="w-14 h-14 rounded-3xl bg-black flex items-center justify-center shadow-2xl shadow-black/20">
                        <Bot size={32} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Valkyr Bot</h1>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1 leading-none">AI-Powered Virtual Assistant</p>
                    </div>
                </div>
                <div className="hidden sm:flex items-center gap-3 px-6 py-3 rounded-full bg-white border border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-500 shadow-sm">
                    <Sparkles size={14} className="text-indigo-500" />
                    Powered by Gemini Pro
                </div>
            </div>

            <Card className="flex-1 flex flex-col p-0 overflow-hidden relative border-none bg-white shadow-2xl shadow-slate-200/50 rounded-[3rem]">
                <div className="absolute inset-0 bg-gradient-to-b from-slate-50/50 to-transparent pointer-events-none" />

                {/* Messages Container */}
                <div
                    ref={scrollRef}
                    className="flex-1 overflow-y-auto p-6 space-y-6"
                >
                    {messages.map((msg, i) => (
                        <MessageBubble key={i} msg={msg} index={i} totalMessages={messages.length} />
                    ))}
                    {loading && (
                        <div className="flex justify-start">
                            <div className="flex gap-4 max-w-[80%]">
                                <div className="w-10 h-10 rounded-2xl bg-white border border-slate-100 flex items-center justify-center shadow-sm">
                                    <Bot size={18} className="text-indigo-500" />
                                </div>
                                <div className="p-6 rounded-4xl bg-slate-50 border border-slate-100 rounded-tl-none flex items-center gap-4 px-6 shadow-sm">
                                    <Loader2 size={18} className="animate-spin text-indigo-500" />
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Thinking...</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Suggested Actions */}
                <div className="px-8 py-6 flex flex-wrap gap-3 border-t border-slate-50 bg-slate-50/30">
                    {[
                        "What events are today?",
                        "How do I earn badges?",
                        "My upcoming registrations",
                        "Campus map help"
                    ].map((action) => (
                        <button
                            key={action}
                            onClick={() => handleSuggestionClick(action)}
                            className="px-5 py-2.5 rounded-full bg-white border border-slate-200 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-black hover:border-black hover:scale-105 transition-all shadow-sm active:scale-95"
                        >
                            {action}
                        </button>
                    ))}
                </div>

                {/* Input Area */}
                <form onSubmit={handleSend} className="p-8 pt-0">
                    <div className="relative group">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Type your message here..."
                            className="w-full bg-slate-50 border border-slate-100 rounded-4xl py-5 pl-8 pr-20 focus:outline-none focus:ring-4 focus:ring-black/5 focus:bg-white transition-all text-sm font-bold group-hover:border-slate-200 shadow-inner"
                            disabled={loading}
                        />
                        <button
                            type="submit"
                            disabled={loading || !input.trim()}
                            className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-2xl bg-black flex items-center justify-center text-white hover:scale-105 transition-all active:scale-90 disabled:opacity-20 shadow-xl shadow-black/20"
                        >
                            <Send size={20} />
                        </button>
                    </div>
                    <p className="text-[9px] text-center text-slate-300 mt-6 uppercase font-black tracking-[0.2em] flex items-center justify-center gap-2">
                        <Info size={12} className="text-slate-200" /> Messages are generated by AI. Verify important info.
                    </p>
                </form>
            </Card>
        </div>
    );
}
