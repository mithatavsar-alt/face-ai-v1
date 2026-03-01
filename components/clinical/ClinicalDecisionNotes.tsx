"use client";

import React, { useState } from "react";

interface ClinicalDecisionNotesProps {
    patientAge?: number;
    patientGender?: "K" | "E";
    harmonyScore?: number;
    symmetryScore?: number;
    labFlags?: Array<{ testName: string; riskLevel: string; message: string }>;
    mimicFindings?: Array<{ region: string; activityLevel: string; asymmetry: number }>;
}

export default function ClinicalDecisionNotes({
    patientAge,
    patientGender,
    harmonyScore,
    symmetryScore,
    labFlags,
    mimicFindings,
}: ClinicalDecisionNotesProps) {
    const [note, setNote] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [source, setSource] = useState<"claude" | "mock" | null>(null);

    const generateNote = async () => {
        setIsLoading(true);
        try {
            const response = await fetch("/api/analysis", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    patientAge: patientAge || 35,
                    patientGender: patientGender || "K",
                    harmonyScore,
                    symmetryScore,
                    labFlags,
                    mimicFindings,
                }),
            });

            const data = await response.json();
            setNote(data.note);
            setSource(data.source);
        } catch (e) {
            console.error("Note generation error:", e);
            setNote("Not oluşturulurken hata oluştu.");
        }
        setIsLoading(false);
    };

    return (
        <div className="card clinical-notes" id="clinical-decision-notes">
            <div className="card__title-row">
                <h2 className="card__title">Klinik Değerlendirme</h2>
                <button
                    className="btn btn--primary btn--sm"
                    onClick={generateNote}
                    disabled={isLoading}
                    id="generate-note-btn"
                >
                    {isLoading ? "Oluşturuluyor..." : "📝 Not Oluştur"}
                </button>
            </div>

            {note ? (
                <div className="clinical-notes__content">
                    {source && (
                        <span className={`clinical-notes__source ${source === "claude" ? "clinical-notes__source--ai" : ""}`}>
                            {source === "claude" ? "🤖 Claude AI" : "📋 Otomatik"}
                        </span>
                    )}
                    <div
                        className="clinical-notes__text"
                        dangerouslySetInnerHTML={{
                            __html: note
                                .replace(/^## (.+)/gm, '<h3 class="note-h2">$1</h3>')
                                .replace(/^### (.+)/gm, '<h4 class="note-h3">$1</h4>')
                                .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
                                .replace(/^- (.+)/gm, '<li class="note-li">$1</li>')
                                .replace(/^> (.+)/gm, '<blockquote class="note-quote">$1</blockquote>')
                                .replace(/\n/g, "<br>"),
                        }}
                    />
                </div>
            ) : (
                <p className="clinical-notes__placeholder">
                    Analiz verilerine dayanarak klinik değerlendirme notu oluşturun
                </p>
            )}
        </div>
    );
}
