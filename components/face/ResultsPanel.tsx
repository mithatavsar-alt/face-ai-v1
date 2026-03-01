"use client";

import React from "react";
import { Phase1Result } from "@/lib/types";

interface ResultsPanelProps {
    result: Phase1Result | null;
    isLoading?: boolean;
}

export default function ResultsPanel({ result, isLoading }: ResultsPanelProps) {
    if (isLoading) {
        return (
            <div className="card results-panel" id="results-panel">
                <h2 className="card__title">Analiz Sonuçları</h2>
                <div className="results-panel__loading">
                    <div className="spinner" />
                    <p>Yüz analizi yapılıyor...</p>
                </div>
            </div>
        );
    }

    if (!result) {
        return (
            <div className="card results-panel results-panel--empty" id="results-panel">
                <h2 className="card__title">Analiz Sonuçları</h2>
                <p className="results-panel__placeholder">
                    Analiz başlatmak için fotoğraf yükleyin
                </p>
            </div>
        );
    }

    const metrics = [
        {
            label: "Yüz Tespit",
            value: result.faceCount > 0 ? "Başarılı" : "Başarısız",
            icon: result.faceCount > 0 ? "✓" : "✕",
            status: result.faceCount > 0 ? "success" : "error",
        },
        {
            label: "Landmark Sayısı",
            value: result.landmarks.length.toString(),
            icon: "◉",
            status: "info",
        },
        {
            label: "İnferans Süresi",
            value: `${result.inferenceMs} ms`,
            icon: "⏱",
            status: "info",
        },
        {
            label: "Çözünürlük",
            value: `${result.imageSize.width} × ${result.imageSize.height}`,
            icon: "▣",
            status: "info",
        },
    ];

    return (
        <div className="card results-panel" id="results-panel">
            <h2 className="card__title">Analiz Metrikleri</h2>
            <div className="metrics-grid">
                {metrics.map((m, i) => (
                    <div key={i} className={`metric-item metric-item--${m.status}`}>
                        <span className="metric-item__icon">{m.icon}</span>
                        <div className="metric-item__content">
                            <span className="metric-item__label">{m.label}</span>
                            <span className="metric-item__value">{m.value}</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="region-summary">
                <h3 className="card__subtitle">Bölge Özeti</h3>
                <div className="region-badges">
                    <span className="region-badge region-badge--jawline">Çene Hattı</span>
                    <span className="region-badge region-badge--lips">Dudaklar</span>
                    <span className="region-badge region-badge--nasolabial">Nasolabial</span>
                    <span className="region-badge region-badge--periorbital">Göz Çevresi</span>
                </div>
            </div>
        </div>
    );
}
