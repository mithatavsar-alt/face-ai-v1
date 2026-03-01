"use client";

import React, { useState, useCallback } from "react";
import { NormalizedLandmark } from "@mediapipe/tasks-vision";
import ImageUploader from "./ImageUploader";
import { detectLandmarks } from "@/lib/mediapipe";
import type { PoseData, PoseType } from "@/lib/types";

const POSE_STEPS: { type: PoseType; title: string; instruction: string; icon: string }[] = [
    { type: "neutral", title: "Nötr İfade", instruction: "Doğal ifadenizle düz bakın", icon: "😐" },
    { type: "smile", title: "Gülümseme", instruction: "Doğal şekilde gülümseyin", icon: "😊" },
    { type: "brow_raise", title: "Kaş Kaldırma", instruction: "Kaşlarınızı yukarı kaldırın", icon: "😲" },
    { type: "frown", title: "Kaş Çatma", instruction: "Kaşlarınızı çatın (kızgın ifade)", icon: "😠" },
    { type: "lip_purse", title: "Dudak Büzme", instruction: "Dudaklarınızı öne doğru büzün", icon: "😗" },
];

interface DynamicMimicCaptureProps {
    onComplete: (poses: PoseData[]) => void;
    onCancel: () => void;
}

export default function DynamicMimicCapture({ onComplete, onCancel }: DynamicMimicCaptureProps) {
    const [currentStep, setCurrentStep] = useState(0);
    const [poses, setPoses] = useState<PoseData[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const currentPose = POSE_STEPS[currentStep];

    const handleImageLoad = useCallback(
        async (img: HTMLImageElement, dataUrl: string) => {
            setIsProcessing(true);
            setError(null);

            try {
                const { result } = await detectLandmarks(img);
                const faceCount = result.faceLandmarks.length;

                if (faceCount === 0) {
                    setError("Yüz tespit edilemedi. Lütfen tekrar deneyin.");
                    setIsProcessing(false);
                    return;
                }

                const landmarks: NormalizedLandmark[] = result.faceLandmarks[0];
                const poseData: PoseData = {
                    poseType: currentPose.type,
                    landmarks,
                    timestamp: new Date().toISOString(),
                    imageDataUrl: dataUrl,
                };

                const updatedPoses = [...poses, poseData];
                setPoses(updatedPoses);

                if (currentStep < POSE_STEPS.length - 1) {
                    setCurrentStep(currentStep + 1);
                } else {
                    onComplete(updatedPoses);
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : "Analiz hatası");
            } finally {
                setIsProcessing(false);
            }
        },
        [currentStep, poses, currentPose, onComplete]
    );

    const handleSkip = () => {
        if (currentStep < POSE_STEPS.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            onComplete(poses);
        }
    };

    return (
        <div className="mimic-capture" id="mimic-capture">
            {/* Progress */}
            <div className="mimic-progress">
                {POSE_STEPS.map((step, i) => (
                    <div
                        key={step.type}
                        className={`mimic-progress__step ${i < currentStep
                                ? "mimic-progress__step--done"
                                : i === currentStep
                                    ? "mimic-progress__step--active"
                                    : ""
                            }`}
                    >
                        <div className="mimic-progress__dot">
                            {i < currentStep ? "✓" : i + 1}
                        </div>
                        <span className="mimic-progress__label">{step.title}</span>
                    </div>
                ))}
            </div>

            {/* Current Pose Card */}
            <div className="card mimic-card">
                <div className="mimic-card__header">
                    <span className="mimic-card__icon">{currentPose.icon}</span>
                    <div>
                        <h3 className="mimic-card__title">
                            Adım {currentStep + 1}/{POSE_STEPS.length}: {currentPose.title}
                        </h3>
                        <p className="mimic-card__instruction">{currentPose.instruction}</p>
                    </div>
                </div>

                <ImageUploader onImageLoad={handleImageLoad} disabled={isProcessing} />

                {error && (
                    <div className="error-banner">
                        <span>⚠</span> {error}
                    </div>
                )}

                {isProcessing && (
                    <div className="mimic-card__processing">
                        <div className="spinner" />
                        <span>Analiz ediliyor...</span>
                    </div>
                )}
            </div>

            {/* Captured Poses Preview */}
            {poses.length > 0 && (
                <div className="mimic-previews">
                    {poses.map((pose, i) => (
                        <div key={i} className="mimic-preview">
                            {pose.imageDataUrl && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={pose.imageDataUrl} alt={POSE_STEPS[i].title} className="mimic-preview__img" />
                            )}
                            <span className="mimic-preview__label">{POSE_STEPS[i].icon} {POSE_STEPS[i].title}</span>
                        </div>
                    ))}
                </div>
            )}

            {/* Actions */}
            <div className="mimic-actions">
                <button className="btn btn--secondary" onClick={onCancel}>
                    İptal
                </button>
                {currentStep > 0 && currentStep <= POSE_STEPS.length - 1 && (
                    <button className="btn btn--secondary" onClick={handleSkip}>
                        Bu Pozu Atla →
                    </button>
                )}
            </div>
        </div>
    );
}
