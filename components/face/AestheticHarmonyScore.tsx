"use client";

import React from "react";
import type { AestheticHarmonyScore as HarmonyScoreType } from "@/lib/types";

interface AestheticHarmonyScoreProps {
    score: HarmonyScoreType;
}

export default function AestheticHarmonyScore({ score }: AestheticHarmonyScoreProps) {
    const circumference = 2 * Math.PI * 54; // radius = 54
    const progress = (score.overall / 100) * circumference;

    const components = [
        { key: "symmetry", label: "Simetri", weight: "30%" },
        { key: "proportions", label: "Oranlar", weight: "30%" },
        { key: "balance", label: "Yüz Dengesi", weight: "20%" },
        { key: "definition", label: "Kontur Netliği", weight: "20%" },
    ] as const;

    return (
        <div className="card harmony-card" id="harmony-score">
            <h2 className="card__title">Estetik Uyum Skoru</h2>

            {/* Circular Gauge */}
            <div className="harmony-gauge">
                <svg className="harmony-gauge__svg" viewBox="0 0 120 120">
                    {/* Background circle */}
                    <circle
                        cx="60" cy="60" r="54"
                        fill="none"
                        stroke="rgba(255,255,255,0.06)"
                        strokeWidth="8"
                    />
                    {/* Progress arc */}
                    <circle
                        cx="60" cy="60" r="54"
                        fill="none"
                        stroke={score.interpretationColor}
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={`${progress} ${circumference}`}
                        strokeDashoffset={circumference * 0.25}
                        className="harmony-gauge__progress"
                        style={{ filter: `drop-shadow(0 0 6px ${score.interpretationColor}40)` }}
                    />
                </svg>
                <div className="harmony-gauge__value">
                    <span className="harmony-gauge__number" style={{ color: score.interpretationColor }}>
                        {score.overall}
                    </span>
                    <span className="harmony-gauge__max">/100</span>
                </div>
                <p className="harmony-gauge__label" style={{ color: score.interpretationColor }}>
                    {score.interpretation}
                </p>
            </div>

            {/* Component Bars */}
            <div className="harmony-details">
                {components.map(({ key, label, weight }) => {
                    const comp = score.components[key];
                    return (
                        <div key={key} className="harmony-bar">
                            <div className="harmony-bar__header">
                                <span className="harmony-bar__label">{label}</span>
                                <span className="harmony-bar__values">
                                    <span className="harmony-bar__score">{comp.score}</span>
                                    <span className="harmony-bar__weight">({weight})</span>
                                </span>
                            </div>
                            <div className="harmony-bar__track">
                                <div
                                    className="harmony-bar__fill"
                                    style={{
                                        width: `${comp.score}%`,
                                        background: score.interpretationColor,
                                        boxShadow: `0 0 8px ${score.interpretationColor}30`,
                                    }}
                                />
                            </div>
                            <p className="harmony-bar__detail">{comp.details}</p>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
