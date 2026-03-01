"use client";

import React, { useState } from "react";
import type { PoseData } from "@/lib/types";

interface PoseComparisonViewProps {
    poses: PoseData[];
}

const POSE_LABELS: Record<string, string> = {
    neutral: "Nötr",
    smile: "Gülümseme",
    brow_raise: "Kaş Kaldırma",
    frown: "Kaş Çatma",
    lip_purse: "Dudak Büzme",
};

export default function PoseComparisonView({ poses }: PoseComparisonViewProps) {
    const neutralPose = poses.find((p) => p.poseType === "neutral");
    const otherPoses = poses.filter((p) => p.poseType !== "neutral");
    const [selectedPose, setSelectedPose] = useState<PoseData | null>(otherPoses[0] || null);

    if (!neutralPose || otherPoses.length === 0) {
        return (
            <div className="card">
                <h2 className="card__title">Poz Karşılaştırma</h2>
                <p className="card__desc">Karşılaştırma için en az 2 poz gerekli (nötr + ifade).</p>
            </div>
        );
    }

    return (
        <div className="card pose-compare" id="pose-comparison">
            <h2 className="card__title">Poz Karşılaştırma</h2>

            {/* Pose Selector */}
            <div className="pose-compare__tabs">
                {otherPoses.map((pose) => (
                    <button
                        key={pose.poseType}
                        className={`pose-compare__tab ${selectedPose?.poseType === pose.poseType ? "pose-compare__tab--active" : ""}`}
                        onClick={() => setSelectedPose(pose)}
                    >
                        {POSE_LABELS[pose.poseType] || pose.poseType}
                    </button>
                ))}
            </div>

            {/* Side-by-side Images */}
            <div className="pose-compare__grid">
                <div className="pose-compare__pane">
                    <span className="pose-compare__pane-label">Nötr</span>
                    {neutralPose.imageDataUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={neutralPose.imageDataUrl}
                            alt="Nötr poz"
                            className="pose-compare__img"
                        />
                    )}
                </div>
                <div className="pose-compare__pane">
                    <span className="pose-compare__pane-label">
                        {selectedPose ? POSE_LABELS[selectedPose.poseType] : "—"}
                    </span>
                    {selectedPose?.imageDataUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={selectedPose.imageDataUrl}
                            alt={POSE_LABELS[selectedPose.poseType]}
                            className="pose-compare__img"
                        />
                    )}
                </div>
            </div>
        </div>
    );
}
