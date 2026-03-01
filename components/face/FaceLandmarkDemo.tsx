"use client";

import React, { useState, useCallback, useRef } from "react";
import { NormalizedLandmark } from "@mediapipe/tasks-vision";
import PhotoCandidateSelector from "./PhotoCandidateSelector";
import CanvasOverlay from "./CanvasOverlay";
import QualityGate from "./QualityGate";
import ResultsPanel from "./ResultsPanel";
import DynamicMimicCapture from "./DynamicMimicCapture";
import AestheticHarmonyScore from "./AestheticHarmonyScore";
import RegionalNeedMap from "./RegionalNeedMap";
import PoseComparisonView from "./PoseComparisonView";
import Disclaimer from "../shared/Disclaimer";
import { detectLandmarks } from "@/lib/mediapipe";
import { checkImageQuality } from "@/lib/quality";
import { calculateHarmonyScore } from "@/lib/harmony-calculator";
import { analyzeMimicMovement } from "@/lib/mimic-analysis";
import type { CandidatePhoto } from "@/lib/photo-scoring";
import type {
    Phase1Result,
    QualityFlags,
    PoseData,
    AestheticHarmonyScore as HarmonyScoreType,
    MimicAnalysisResult,
} from "@/lib/types";

type AnalysisMode = "basic" | "mimic";

export default function FaceLandmarkDemo() {
    const [image, setImage] = useState<HTMLImageElement | null>(null);
    const [landmarks, setLandmarks] = useState<NormalizedLandmark[] | null>(null);
    const [result, setResult] = useState<Phase1Result | null>(null);
    const [qualityFlags, setQualityFlags] = useState<QualityFlags | null>(null);
    const [showLandmarks, setShowLandmarks] = useState(true);
    const [showRegions, setShowRegions] = useState(true);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isModelLoading, setIsModelLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Phase 2 state
    const [mode, setMode] = useState<AnalysisMode>("basic");
    const [harmonyScore, setHarmonyScore] = useState<HarmonyScoreType | null>(null);
    const [mimicResult, setMimicResult] = useState<MimicAnalysisResult | null>(null);
    const [capturedPoses, setCapturedPoses] = useState<PoseData[]>([]);

    // Photo candidate state
    const [selectedCandidate, setSelectedCandidate] = useState<CandidatePhoto | null>(null);

    const imageRef = useRef<HTMLImageElement | null>(null);

    const handlePhotoSelected = useCallback((candidate: CandidatePhoto) => {
        setSelectedCandidate(candidate);
        setImage(candidate.image);
        imageRef.current = candidate.image;
        setLandmarks(null);
        setResult(null);
        setQualityFlags(null);
        setError(null);
        setHarmonyScore(null);
    }, []);

    const runAnalysis = useCallback(async () => {
        const img = imageRef.current;
        if (!img) return;

        setIsAnalyzing(true);
        setError(null);

        try {
            setIsModelLoading(true);
            const { result: detectionResult, inferenceMs } = await detectLandmarks(img);
            setIsModelLoading(false);

            const faceCount = detectionResult.faceLandmarks.length;
            const faceLandmarks: NormalizedLandmark[] = faceCount > 0
                ? detectionResult.faceLandmarks[0]
                : [];

            let faceBounds: { x: number; y: number; width: number; height: number } | undefined;
            if (faceLandmarks.length > 0) {
                const xs = faceLandmarks.map((l) => l.x);
                const ys = faceLandmarks.map((l) => l.y);
                faceBounds = {
                    x: Math.min(...xs) * img.naturalWidth,
                    y: Math.min(...ys) * img.naturalHeight,
                    width: (Math.max(...xs) - Math.min(...xs)) * img.naturalWidth,
                    height: (Math.max(...ys) - Math.min(...ys)) * img.naturalHeight,
                };
            }

            const flags = checkImageQuality(img, faceCount, faceBounds);
            setQualityFlags(flags);

            if (faceCount > 0) {
                setLandmarks(faceLandmarks);

                // Calculate harmony score
                const harmony = calculateHarmonyScore(faceLandmarks);
                setHarmonyScore(harmony);
            }

            const analysisResult: Phase1Result = {
                landmarks: faceLandmarks,
                faceCount,
                inferenceMs,
                imageSize: { width: img.naturalWidth, height: img.naturalHeight },
                qualityFlags: flags,
                timestamp: new Date().toISOString(),
            };

            setResult(analysisResult);

            fetch("/api/metrics", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    timestamp: analysisResult.timestamp,
                    inferenceMs: analysisResult.inferenceMs,
                    faceCount: analysisResult.faceCount,
                    landmarkCount: analysisResult.landmarks.length,
                    imageWidth: analysisResult.imageSize.width,
                    imageHeight: analysisResult.imageSize.height,
                    qualityFlags: analysisResult.qualityFlags,
                }),
            }).catch(console.error);
        } catch (err) {
            setIsModelLoading(false);
            const message = err instanceof Error ? err.message : "Analiz sırasında bir hata oluştu";
            setError(message);
        } finally {
            setIsAnalyzing(false);
        }
    }, []);

    const handleMimicComplete = useCallback((poses: PoseData[]) => {
        setCapturedPoses(poses);
        const neutralPose = poses.find((p) => p.poseType === "neutral");

        if (neutralPose && poses.length > 1) {
            const mimic = analyzeMimicMovement(neutralPose, poses.filter((p) => p.poseType !== "neutral"));
            setMimicResult(mimic);

            // Calculate harmony from neutral pose
            const harmony = calculateHarmonyScore(neutralPose.landmarks);
            setHarmonyScore(harmony);

            // Show neutral pose in canvas
            setLandmarks(neutralPose.landmarks);
            if (neutralPose.imageDataUrl) {
                const img = new Image();
                img.onload = () => setImage(img);
                img.src = neutralPose.imageDataUrl;
            }
        }

        setMode("basic"); // Back to results view
    }, []);

    const canvasWidth = image ? Math.min(image.naturalWidth, 640) : 640;
    const canvasHeight = image
        ? Math.round((image.naturalHeight / image.naturalWidth) * canvasWidth)
        : 480;

    // Show mimic capture wizard
    if (mode === "mimic") {
        return (
            <div className="analysis-layout analysis-layout--full">
                <DynamicMimicCapture
                    onComplete={handleMimicComplete}
                    onCancel={() => setMode("basic")}
                />
            </div>
        );
    }

    return (
        <div className="analysis-layout">
            {/* LEFT COLUMN */}
            <div className="analysis-left">
                <div className="card">
                    <div className="card__title-row">
                        <h2 className="card__title">Fotoğraf Seçimi</h2>
                        <button
                            className="btn btn--secondary btn--sm"
                            onClick={() => setMode("mimic")}
                            id="start-mimic-btn"
                        >
                            🎭 Mimik Analizi
                        </button>
                    </div>

                    {/* 3-Photo Candidate Selector */}
                    <PhotoCandidateSelector
                        onPhotoSelected={handlePhotoSelected}
                        disabled={isAnalyzing}
                    />

                    {selectedCandidate && (
                        <button
                            className="btn btn--primary analysis-run-btn"
                            onClick={runAnalysis}
                            disabled={isAnalyzing}
                            id="run-analysis-btn"
                        >
                            {isModelLoading
                                ? "Model yükleniyor..."
                                : isAnalyzing
                                    ? "Analiz ediliyor..."
                                    : `Analizi Başlat (Skor: ${selectedCandidate.qualityScore})`}
                        </button>
                    )}

                    <QualityGate flags={qualityFlags} />

                    {error && (
                        <div className="error-banner" id="analysis-error">
                            <span>⚠</span> {error}
                        </div>
                    )}
                </div>

                {image && (
                    <div className="card">
                        <div className="canvas-container">
                            <CanvasOverlay
                                image={image}
                                landmarks={landmarks}
                                showLandmarks={showLandmarks}
                                showRegions={showRegions}
                                width={canvasWidth}
                                height={canvasHeight}
                            />
                        </div>

                        {landmarks && (
                            <div className="toggle-row">
                                <label className="toggle" id="toggle-landmarks">
                                    <input
                                        type="checkbox"
                                        checked={showLandmarks}
                                        onChange={(e) => setShowLandmarks(e.target.checked)}
                                    />
                                    <span className="toggle__slider" />
                                    <span className="toggle__label">Landmark Noktaları</span>
                                </label>

                                <label className="toggle" id="toggle-regions">
                                    <input
                                        type="checkbox"
                                        checked={showRegions}
                                        onChange={(e) => setShowRegions(e.target.checked)}
                                    />
                                    <span className="toggle__slider" />
                                    <span className="toggle__label">Bölge Overlay</span>
                                </label>
                            </div>
                        )}
                    </div>
                )}

                {/* Pose Comparison (Phase 2) */}
                {capturedPoses.length > 1 && (
                    <PoseComparisonView poses={capturedPoses} />
                )}
            </div>

            {/* RIGHT COLUMN */}
            <div className="analysis-right">
                <ResultsPanel result={result} isLoading={isAnalyzing} />

                {/* Harmony Score (Phase 2) */}
                {harmonyScore && <AestheticHarmonyScore score={harmonyScore} />}

                {/* Regional Need Map (Phase 2) */}
                {mimicResult && <RegionalNeedMap analysisResult={mimicResult} />}

                <Disclaimer />
            </div>
        </div>
    );
}
