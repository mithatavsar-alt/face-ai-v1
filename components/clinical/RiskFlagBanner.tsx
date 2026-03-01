"use client";

import React from "react";
import type { LabRiskResult } from "@/lib/types";

interface RiskFlagBannerProps {
    riskResult: LabRiskResult;
}

const RISK_CONFIG = {
    red: { icon: "⛔", label: "KRİTİK", className: "risk-banner--red" },
    yellow: { icon: "⚠", label: "DİKKAT", className: "risk-banner--yellow" },
    green: { icon: "✓", label: "NORMAL", className: "risk-banner--green" },
};

export default function RiskFlagBanner({ riskResult }: RiskFlagBannerProps) {
    const config = RISK_CONFIG[riskResult.overallRisk];

    return (
        <div className="risk-banner-container" id="risk-flag-banner">
            {/* Overall Banner */}
            <div className={`risk-banner ${config.className}`}>
                <span className="risk-banner__icon">{config.icon}</span>
                <div className="risk-banner__content">
                    <span className="risk-banner__label">{config.label}</span>
                    <span className="risk-banner__summary">{riskResult.summary}</span>
                </div>
            </div>

            {/* Individual Flags */}
            <div className="risk-flags">
                {riskResult.flags.map((flag, i) => {
                    const flagConfig = RISK_CONFIG[flag.riskLevel];
                    return (
                        <div key={i} className={`risk-flag ${flagConfig.className}`}>
                            <div className="risk-flag__header">
                                <span className="risk-flag__icon">{flagConfig.icon}</span>
                                <span className="risk-flag__test">{flag.testName}</span>
                                <span className="risk-flag__value">
                                    {flag.value} {flag.unit}
                                </span>
                            </div>
                            <p className="risk-flag__message">{flag.message}</p>
                            <p className="risk-flag__range">Referans: {flag.normalRange} {flag.unit}</p>
                            {flag.recommendation && (
                                <p className="risk-flag__rec">{flag.recommendation}</p>
                            )}
                            {flag.isExpired && (
                                <span className="risk-flag__expired">⏰ {flag.daysOld} gün önce</span>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
