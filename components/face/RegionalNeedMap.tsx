"use client";

import React from "react";
import type { MimicAnalysisResult } from "@/lib/types";

interface RegionalNeedMapProps {
    analysisResult: MimicAnalysisResult;
}

const NEED_CONFIG = {
    high: { color: "#EF4444", bg: "rgba(239, 68, 68, 0.12)", label: "Yüksek", dots: "●●●" },
    moderate: { color: "#F59E0B", bg: "rgba(245, 158, 11, 0.12)", label: "Orta", dots: "●●○" },
    low: { color: "#22C55E", bg: "rgba(34, 197, 94, 0.12)", label: "Düşük", dots: "●○○" },
};

export default function RegionalNeedMap({ analysisResult }: RegionalNeedMapProps) {
    const regions = Object.values(analysisResult.regions);

    // Calculate total need score
    const totalScore = regions.reduce((sum, r) => {
        return sum + (r.activityLevel === "high" ? 3 : r.activityLevel === "moderate" ? 2 : 1);
    }, 0);
    const maxScore = regions.length * 3;

    return (
        <div className="card need-map" id="regional-need-map">
            <h2 className="card__title">Bölgesel İhtiyaç Haritası</h2>

            {/* Total Score */}
            <div className="need-map__total">
                <span className="need-map__total-value">{totalScore}/{maxScore}</span>
                <span className="need-map__total-label">Toplam İhtiyaç Skoru</span>
            </div>

            {/* Legend */}
            <div className="need-map__legend">
                <span className="need-map__legend-item" style={{ color: NEED_CONFIG.high.color }}>● Yüksek</span>
                <span className="need-map__legend-item" style={{ color: NEED_CONFIG.moderate.color }}>● Orta</span>
                <span className="need-map__legend-item" style={{ color: NEED_CONFIG.low.color }}>● Düşük</span>
            </div>

            {/* Region List */}
            <div className="need-map__regions">
                {regions.map((region) => {
                    const config = NEED_CONFIG[region.activityLevel];
                    return (
                        <div
                            key={region.region}
                            className="need-map__region"
                            style={{ borderLeftColor: config.color }}
                        >
                            <div className="need-map__region-header">
                                <span className="need-map__region-name">{region.regionTR}</span>
                                <span className="need-map__region-dots" style={{ color: config.color }}>
                                    {config.dots}
                                </span>
                            </div>
                            <div className="need-map__region-detail">
                                <span
                                    className="need-map__region-badge"
                                    style={{ background: config.bg, color: config.color }}
                                >
                                    {config.label}
                                </span>
                                <span className="need-map__region-asym">
                                    Asimetri: {Math.round(region.asymmetryRatio * 100)}%
                                </span>
                            </div>
                            <div className="need-map__region-bar-track">
                                <div
                                    className="need-map__region-bar-fill"
                                    style={{
                                        width: `${region.activityLevel === "high" ? 90 : region.activityLevel === "moderate" ? 55 : 25}%`,
                                        background: config.color,
                                        boxShadow: `0 0 8px ${config.color}30`,
                                    }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Symmetry Summary */}
            <div className="need-map__symmetry">
                <h3 className="card__subtitle">Simetri Analizi</h3>
                <div className="need-map__sym-grid">
                    {[
                        { label: "Gülümseme", data: analysisResult.symmetry.smile },
                        { label: "Kaş Kaldırma", data: analysisResult.symmetry.browRaise },
                        { label: "Kaş Çatma", data: analysisResult.symmetry.frown },
                    ].map((item) => (
                        <div key={item.label} className="need-map__sym-item">
                            <span className="need-map__sym-label">{item.label}</span>
                            <span className="need-map__sym-value">{item.data.overall}%</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
