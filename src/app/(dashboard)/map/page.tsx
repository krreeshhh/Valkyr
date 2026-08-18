"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
    MapPin,
    Navigation,
    Search,
    Layers,
    Info,
    Calendar,
    Zap,
    Sparkles
} from "lucide-react";
import { Card, Button } from "@/components/ui";

const venues = [
    { id: 1, name: "Sri Ramakrishna College Main Auditorium", type: "Event Hall", query: "Sri+Ramakrishna+College+Main+Auditorium", events: 3, energy: "Optimal" },
    { id: 2, name: "SRCAS Innovation Lab", type: "Workshop", query: "SRCAS+Innovation+Lab", events: 1, energy: "Optimal" },
    { id: 3, name: "SRCAS Sports Complex", type: "Arena", query: "SRCAS+Sports+Complex", events: 2, energy: "Efficient" },
    { id: 4, name: "SRCAS Library Square", type: "Plaza", query: "Sri+Ramakrishna+College+Library", events: 0, energy: "Optimal" },
    { id: 5, name: "SRCAS Faculty Club", type: "Hall", query: "Sri+Ramakrishna+College+Faculty+Club", events: 1, energy: "Stable" },
];

export default function CampusMapPage() {
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedVenue, setSelectedVenue] = useState(venues[0]);
    const [mapType, setMapType] = useState<"roadmap" | "satellite">("roadmap");

    const filteredVenues = venues.filter(v =>
        v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.type.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const mapUrl = `https://maps.google.com/maps?q=${selectedVenue.query}&t=${mapType === "satellite" ? "k" : ""}&z=18&ie=UTF8&iwloc=&output=embed`;

    return (
        <div className="space-y-6 lg:h-[calc(100vh-8rem)] flex flex-col">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black mb-2">Campus Map</h1>
                    <p className="text-slate-400">Navigate to your events with real-time venue status.</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative group flex-1 md:flex-none">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-black transition-colors" size={18} />
                        <input
                            type="text"
                            placeholder="Search venue..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-white border border-slate-200 rounded-full py-2.5 pl-14 pr-6 text-sm outline-none focus:ring-4 focus:ring-black/5 w-full md:min-w-[280px] text-slate-900 transition-all shadow-sm"
                        />
                    </div>
                    <Button
                        variant="outline"
                        className={`p-3 shrink-0 rounded-xl border-slate-200 shadow-sm ${mapType === "satellite" ? "bg-black text-white border-black" : "bg-white"}`}
                        onClick={() => setMapType(mapType === "roadmap" ? "satellite" : "roadmap")}
                    >
                        <Layers size={18} />
                    </Button>
                </div>
            </div>

            <div className="flex-1 flex flex-col lg:flex-row gap-8 min-h-[500px] lg:min-h-0">
                {/* Map Container */}
                <Card className="flex-1 p-0 relative overflow-hidden bg-slate-50 border-none shadow-2xl shadow-slate-200/50 group rounded-4xl">
                    <iframe
                        width="100%"
                        height="100%"
                        src={mapUrl}
                        title="Campus Map"
                        className="transition-all duration-700 border-0"
                        style={{ filter: mapType === "roadmap" ? "grayscale(0.2) contrast(1.1)" : "none" }}
                    ></iframe>
                </Card>

                {/* Sidebar Context */}
                <div className="w-full lg:w-80 flex flex-col gap-8 overflow-y-auto pr-2 custom-scrollbar">
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase leading-none">Venue <br /> Insights</h2>
                    <div className="space-y-4">
                        {filteredVenues.map((venue) => (
                            <Card
                                key={venue.id}
                                className={`p-6 transition-all cursor-pointer group border-none shadow-xl shadow-slate-200/30 rounded-4xl ${selectedVenue.id === venue.id ? "bg-white ring-2 ring-black" : "bg-slate-50/50 hover:bg-white hover:shadow-2xl hover:shadow-slate-200"}`}
                                onClick={() => setSelectedVenue(venue)}
                            >
                                <div className="flex items-center justify-between mb-6">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-sm ${selectedVenue.id === venue.id ? "bg-black text-white rotate-6" : "bg-white text-slate-400 group-hover:text-black"}`}>
                                            <Navigation size={22} />
                                        </div>
                                        <div>
                                            <p className={`font-black text-sm transition-colors uppercase tracking-tight ${selectedVenue.id === venue.id ? "text-slate-900" : "text-slate-500 group-hover:text-slate-900"}`}>{venue.name}</p>
                                            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">{venue.type}</p>
                                        </div>
                                    </div>
                                    <Button variant="ghost" className="p-2 h-auto text-slate-300 hover:text-black hover:bg-transparent">
                                        <Info size={18} />
                                    </Button>
                                </div>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest py-3 border-t border-slate-100/50">
                                        <span className="flex items-center gap-2 text-slate-400"><Calendar size={14} className="text-black" /> Live Events</span>
                                        <span className="text-slate-900">{venue.events}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest py-3 border-t border-slate-100/50">
                                        <span className="flex items-center gap-2 text-slate-400"><Zap size={14} className="text-black" /> Energy Usage</span>
                                        <span className={venue.energy === "Optimal" ? "text-emerald-500" : "text-amber-500"}>{venue.energy}</span>
                                    </div>
                                </div>
                                <Button
                                    fullWidth
                                    variant={selectedVenue.id === venue.id ? "black" : "outline"}
                                    className="mt-6 text-[10px] font-black uppercase tracking-widest h-11 rounded-full shadow-lg shadow-black/5"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedVenue(venue);
                                    }}
                                >
                                    {selectedVenue.id === venue.id ? "Currently Viewing" : "Navigate"}
                                </Button>
                            </Card>
                        ))}
                        {filteredVenues.length === 0 && (
                            <div className="py-20 text-center text-slate-300 border-2 border-dashed border-slate-100 rounded-4xl uppercase text-[10px] font-black tracking-widest">
                                No venues match "{searchTerm}"
                            </div>
                        )}
                    </div>

                    <Card className="bg-slate-50/50 border-none p-8 mt-auto rounded-4xl">
                        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4 flex items-center gap-2.5">
                            <Sparkles size={14} className="text-amber-500" /> Intelligence
                        </h3>
                        <p className="text-xs font-bold text-slate-600 leading-relaxed uppercase tracking-tight">
                            The <span className="text-black">Main Auditorium</span> has a dynamic capacity system that adjusts based on real-time check-ins.
                        </p>
                    </Card>
                </div>
            </div>
        </div>
    );
}
