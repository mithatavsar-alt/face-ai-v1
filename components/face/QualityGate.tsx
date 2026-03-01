"use client";

import React from "react";
import { QualityFlags } from "@/lib/types";

interface QualityGateProps {
    flags: QualityFlags | null;
    onOverride?: () => void;
}

export default function QualityGate({ flags, onOverride }: QualityGateProps) {
    if (!flags) return null;

    if (flags.overallPass && flags.warnings.length === 0) {
        return (
            <div className="quality-gate quality-gate--pass" id="quality-gate-pass">
                <div className="quality-gate__icon">✓</div>
                <p className="quality-gate__text">Kalite kontrolü başarılı</p>
            </div>
        );
    }

    return (
        <div
            className={`quality-gate ${flags.overallPass ? "quality-gate--warn" : "quality-gate--fail"}`}
            id="quality-gate-result"
        >
            <div className="quality-gate__icon">{flags.overallPass ? "⚠" : "✕"}</div>
            <div className="quality-gate__content">
                <p className="quality-gate__title">
                    {flags.overallPass ? "Uyarılar Mevcut" : "Kalite Kontrolü Başarısız"}
                </p>
                <ul className="quality-gate__list">
                    {flags.warnings.map((w, i) => (
                        <li key={i}>{w}</li>
                    ))}
                </ul>
                {!flags.overallPass && onOverride && (
                    <button className="quality-gate__override" onClick={onOverride} id="quality-override-btn">
                        Yine de devam et
                    </button>
                )}
            </div>
        </div>
    );
}
