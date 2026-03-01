"use client";

import React, { useState, useMemo, useCallback } from "react";
import InjectionAdvisoryPanel from "@/components/clinical/InjectionAdvisoryPanel";
import {
    metricsToInjectionInput,
    generateAutoFillJSON,
    type RegionMetrics,
} from "@/lib/advisory-autofill";
import type { InjectionInput, FacialRegion } from "@/lib/injection-advisory";

// ── Simulated region metrics from face analysis ──
// In production, these come from mimic analysis engine

const DEMO_REGIONS: {
    region: FacialRegion;
    label: string;
    icon: string;
    metrics: RegionMetrics;
}[] = [
        {
            region: "forehead",
            label: "Alın",
            icon: "🔲",
            metrics: { severity_score: 0.55, muscle_activity_score: 0.7, volume_loss_score: 0.2, asymmetry_index: 0.05, region_confidence: 0.85 },
        },
        {
            region: "glabella",
            label: "Glabella",
            icon: "🔳",
            metrics: { severity_score: 0.72, muscle_activity_score: 0.8, volume_loss_score: 0.15, asymmetry_index: 0.08, region_confidence: 0.9 },
        },
        {
            region: "periorbital",
            label: "Göz Çevresi",
            icon: "👁",
            metrics: { severity_score: 0.4, muscle_activity_score: 0.5, volume_loss_score: 0.45, asymmetry_index: 0.12, region_confidence: 0.78 },
        },
        {
            region: "nasolabial",
            label: "Nasolabial",
            icon: "📐",
            metrics: { severity_score: 0.35, muscle_activity_score: 0.4, volume_loss_score: 0.6, asymmetry_index: 0.15, region_confidence: 0.82 },
        },
        {
            region: "perioral",
            label: "Dudak Çevresi",
            icon: "👄",
            metrics: { severity_score: 0.28, muscle_activity_score: 0.35, volume_loss_score: 0.5, asymmetry_index: 0.06, region_confidence: 0.75 },
        },
        {
            region: "jawline",
            label: "Çene Hattı",
            icon: "🔷",
            metrics: { severity_score: 0.45, muscle_activity_score: 0.65, volume_loss_score: 0.35, asymmetry_index: 0.22, region_confidence: 0.88 },
        },
    ];

export default function AdvisoryPage() {
    const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
    const [autoFillInput, setAutoFillInput] = useState<InjectionInput | undefined>();
    const [autoFillJSON, setAutoFillJSON] = useState<string | null>(null);
    const [patientAge] = useState(38);
    const [patientGender] = useState<"female" | "male">("female");

    const handleRegionClick = useCallback(
        (regionKey: string, metrics: RegionMetrics) => {
            setSelectedRegion(regionKey);

            // Generate auto-fill JSON (per Improvements3.md spec)
            const json = generateAutoFillJSON(regionKey, metrics, "BILATERAL");
            setAutoFillJSON(JSON.stringify(json, null, 2));

            // Convert to InjectionInput for the panel
            const input = metricsToInjectionInput(regionKey, metrics, patientAge, patientGender);
            setAutoFillInput(input);
        },
        [patientAge, patientGender]
    );

    const regionEntry = useMemo(
        () => DEMO_REGIONS.find((r) => r.region === selectedRegion),
        [selectedRegion]
    );

    return (
        <main className="page-content">
            <div className="page-header">
                <h1 className="page-title">Enjeksiyon Danışmanlığı</h1>
                <p className="page-subtitle">
                    Bölgesel klinik değerlendirme ve konservatif tedavi planı — Yalnızca Dr. Müjde
                </p>
            </div>

            {/* ─── Region Picker ─── */}
            <div className="card region-picker" id="region-picker">
                <h2 className="card__title">Bölge Seçimi (AI Metrik Kaynağı)</h2>
                <p className="card__subtitle">
                    Bir bölgeye tıklayarak analiz metriklerini danışmanlık formuna aktarın
                </p>
                <div className="region-picker__grid">
                    {DEMO_REGIONS.map((r) => (
                        <button
                            key={r.region}
                            className={`region-picker__btn ${selectedRegion === r.region ? "region-picker__btn--active" : ""}`}
                            onClick={() => handleRegionClick(r.region, r.metrics)}
                            id={`region-pick-${r.region}`}
                        >
                            <span className="region-picker__icon">{r.icon}</span>
                            <span className="region-picker__label">{r.label}</span>
                            <span className="region-picker__score">
                                {Math.round(r.metrics.severity_score * 100)}%
                            </span>
                        </button>
                    ))}
                </div>

                {/* Auto-Fill JSON Output */}
                {autoFillJSON && regionEntry && (
                    <div className="region-picker__json">
                        <h3 className="region-picker__json-title">
                            AI Parametre Önerisi — {regionEntry.label}
                        </h3>
                        <pre className="region-picker__json-code">{autoFillJSON}</pre>
                    </div>
                )}
            </div>

            {/* ─── Advisory Panel (auto-filled) ─── */}
            <InjectionAdvisoryPanel initialInput={autoFillInput} />
        </main>
    );
}
