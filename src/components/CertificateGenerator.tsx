"use client";

import { jsPDF } from "jspdf";
import { Award, Download, ShieldCheck, Sparkles } from "lucide-react";
import { Card, Button } from "@/components/ui";

interface CertificateProps {
    participantName: string;
    eventName: string;
    date: string;
    organizerName: string;
}

export function CertificateGenerator({
    participantName,
    eventName,
    date,
    organizerName
}: CertificateProps) {

    const generatePDF = () => {
        const doc = new jsPDF({
            orientation: "landscape",
            unit: "mm",
            format: "a4"
        });

        // Background color (Pure White)
        doc.setFillColor(255, 255, 255);
        doc.rect(0, 0, 297, 210, "F");

        // Border (Minimalist Slate)
        doc.setDrawColor(226, 232, 240); // slate-200
        doc.setLineWidth(1);
        doc.rect(15, 15, 267, 180);

        // Inner Border (Black)
        doc.setDrawColor(0, 0, 0);
        doc.setLineWidth(0.2);
        doc.rect(20, 20, 257, 170);

        // Text Content
        doc.setTextColor(15, 23, 42); // slate-900
        doc.setFont("helvetica", "bold");
        doc.setFontSize(36);
        doc.text("ARCHWELL AI", 148, 50, { align: "center" });

        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(148, 163, 184); // slate-400
        doc.text("NEURAL ECOSYSTEM CERTIFICATE", 148, 58, { align: "center" });

        doc.setTextColor(15, 23, 42);
        doc.setFontSize(14);
        doc.setFont("helvetica", "normal");
        doc.text("SYSTEM VALIDATION OF ACHIEVEMENT", 148, 90, { align: "center" });

        doc.setFontSize(32);
        doc.setFont("helvetica", "bold");
        doc.text(participantName.toUpperCase(), 148, 110, { align: "center" });

        doc.setFontSize(12);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(100, 116, 139); // slate-500
        doc.text("Has successfully integrated and completed the protocol", 148, 125, { align: "center" });

        doc.setFontSize(22);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text(eventName.toUpperCase(), 148, 140, { align: "center" });

        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(148, 163, 184);
        doc.text(`VALIDATED ON ${date.toUpperCase()}`, 148, 155, { align: "center" });

        // Footer
        doc.setDrawColor(226, 232, 240);
        doc.line(60, 185, 120, 185);
        doc.line(177, 185, 237, 185);

        doc.setFontSize(9);
        doc.setTextColor(15, 23, 42);
        doc.setFont("helvetica", "bold");
        doc.text("ALEX JOHNSON", 90, 192, { align: "center" });
        doc.setFont("helvetica", "normal");
        doc.text("Systems Coordinator", 90, 197, { align: "center" });

        doc.setFont("helvetica", "bold");
        doc.text(organizerName.toUpperCase(), 207, 192, { align: "center" });
        doc.setFont("helvetica", "normal");
        doc.text("Protocol Lead", 207, 197, { align: "center" });

        // Official Seal (Black)
        doc.setFillColor(0, 0, 0);
        doc.circle(148, 185, 8, "F");
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(7);
        doc.text("AI", 148, 186.5, { align: "center" });

        doc.save(`${participantName}_Archwell_Certificate.pdf`);
    };

    return (
        <Card className="p-10 border-none bg-white shadow-2xl shadow-slate-200/50 flex flex-col items-center text-center">
            <div className="w-20 h-20 rounded-3xl bg-black flex items-center justify-center text-white mb-8 shadow-2xl shadow-black/20 transition-transform hover:rotate-12">
                <Award size={36} />
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-3 uppercase tracking-tight">Merit Issuance</h3>
            <p className="text-[11px] font-black text-slate-400 mb-10 max-w-[240px] mx-auto leading-relaxed uppercase tracking-widest">
                Congratulations. Your participation in <span className="text-black">{eventName}</span> has been validated.
            </p>

            <div className="w-full aspect-[1.414/1] bg-slate-50 rounded-4xl border border-slate-100 mb-10 relative overflow-hidden flex items-center justify-center p-6 shadow-inner">
                <div className="w-full h-full border-2 border-slate-200/50 rounded-2xl flex flex-col items-center justify-center bg-white shadow-sm">
                    <ShieldCheck size={48} className="text-slate-200 mb-3" />
                    <div className="px-4 py-1.5 rounded-full bg-slate-50 border border-slate-100 flex items-center gap-2">
                        <Sparkles size={12} className="text-black" />
                        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">Archwell Certified</p>
                    </div>
                </div>
            </div>

            <Button variant="black" fullWidth onClick={generatePDF} className="flex items-center justify-center gap-3 py-6 text-[11px] font-black uppercase tracking-[0.2em] rounded-full shadow-2xl shadow-black/20 hover:scale-[1.02] active:scale-[0.98]">
                <Download size={20} /> INITIALIZE DOWNLOAD
            </Button>
        </Card>
    );
}
