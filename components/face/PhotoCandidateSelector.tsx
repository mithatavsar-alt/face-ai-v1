"use client";

import React, { useState, useCallback } from "react";
import { scorePhoto } from "@/lib/photo-scoring";
import { detectLandmarks } from "@/lib/mediapipe";
import type { CandidatePhoto } from "@/lib/photo-scoring";

interface PhotoCandidateSelectorProps {
    onPhotoSelected: (photo: CandidatePhoto) => void;
    disabled?: boolean;
}

const MAX_PHOTOS = 3;

const QUALITY_COLORS: Record<string, string> = {
    Uygun: "var(--success)",
    Orta: "var(--warning)",
    Zayıf: "var(--error)",
};

export default function PhotoCandidateSelector({ onPhotoSelected, disabled }: PhotoCandidateSelectorProps) {
    const [photos, setPhotos] = useState<CandidatePhoto[]>([]);
    const [autoPick, setAutoPick] = useState(true);
    const [selectedId, setSelectedId] = useState<string | undefined>();
    const [scoring, setScoring] = useState(false);

    const processPhoto = useCallback(async (file: File) => {
        if (photos.length >= MAX_PHOTOS) return;

        setScoring(true);

        const dataUrl = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.readAsDataURL(file);
        });

        const img = await new Promise<HTMLImageElement>((resolve) => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.src = dataUrl;
        });

        // Detect face for scoring
        let faceDetected = false;
        let faceBox: { x: number; y: number; width: number; height: number } | undefined;

        try {
            const { result } = await detectLandmarks(img);
            faceDetected = result.faceLandmarks.length > 0;

            if (faceDetected) {
                const lms = result.faceLandmarks[0];
                const xs = lms.map((l) => l.x);
                const ys = lms.map((l) => l.y);
                faceBox = {
                    x: Math.min(...xs) * img.naturalWidth,
                    y: Math.min(...ys) * img.naturalHeight,
                    width: (Math.max(...xs) - Math.min(...xs)) * img.naturalWidth,
                    height: (Math.max(...ys) - Math.min(...ys)) * img.naturalHeight,
                };
            }
        } catch {
            // If MediaPipe fails, continue without face data
        }

        const scoringResult = scorePhoto(img, faceDetected, faceBox);
        const id = `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

        const candidate: CandidatePhoto = {
            id,
            dataUrl,
            image: img,
            ...scoringResult,
        };

        const updated = [...photos, candidate];
        setPhotos(updated);

        // Auto-pick: choose best among faceDetected==true by max score
        if (autoPick) {
            const withFace = updated.filter((p) => p.faceDetected);
            if (withFace.length > 0) {
                const best = withFace.reduce((a, b) => (a.qualityScore > b.qualityScore ? a : b));
                setSelectedId(best.id);
                onPhotoSelected(best);
            }
        }

        setScoring(false);
    }, [photos, autoPick, onPhotoSelected]);

    const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;

        for (let i = 0; i < Math.min(files.length, MAX_PHOTOS - photos.length); i++) {
            processPhoto(files[i]);
        }

        e.target.value = "";
    }, [photos.length, processPhoto]);

    const handleSlotClick = useCallback((index: number) => {
        if (photos[index]) {
            // Manual selection
            setAutoPick(false);
            setSelectedId(photos[index].id);
            onPhotoSelected(photos[index]);
        }
    }, [photos, onPhotoSelected]);

    const handleRemove = useCallback((index: number, e: React.MouseEvent) => {
        e.stopPropagation();
        const removed = photos[index];
        const updated = photos.filter((_, i) => i !== index);
        setPhotos(updated);

        if (selectedId === removed.id) {
            // Re-select best if auto
            if (autoPick && updated.length > 0) {
                const withFace = updated.filter((p) => p.faceDetected);
                if (withFace.length > 0) {
                    const best = withFace.reduce((a, b) => (a.qualityScore > b.qualityScore ? a : b));
                    setSelectedId(best.id);
                    onPhotoSelected(best);
                } else {
                    setSelectedId(undefined);
                }
            } else {
                setSelectedId(undefined);
            }
        }
    }, [photos, selectedId, autoPick, onPhotoSelected]);

    const emptySlots = MAX_PHOTOS - photos.length;

    return (
        <div className="candidate-selector" id="photo-candidate-selector">
            <div className="candidate-selector__header">
                <span className="candidate-selector__title">Fotoğraf Seçimi</span>
                <span className="candidate-selector__hint">
                    {photos.length}/3 • {autoPick ? "🤖 Otomatik Seçim" : "✋ Manuel Seçim"}
                </span>
            </div>

            <div className="candidate-grid">
                {/* Filled slots */}
                {photos.map((photo, i) => (
                    <div
                        key={photo.id}
                        className={`candidate-card ${selectedId === photo.id ? "candidate-card--selected" : ""}`}
                        onClick={() => handleSlotClick(i)}
                        id={`candidate-${i}`}
                    >
                        <div className="candidate-card__img-wrap">
                            <img src={photo.dataUrl} alt={`Fotoğraf ${i + 1}`} className="candidate-card__img" />
                            {selectedId === photo.id && (
                                <div className="candidate-card__check">✓</div>
                            )}
                            <button
                                className="candidate-card__remove"
                                onClick={(e) => handleRemove(i, e)}
                                title="Kaldır"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Score badge */}
                        <div className="candidate-card__score-row">
                            <span
                                className="candidate-card__score"
                                style={{ color: QUALITY_COLORS[photo.qualityLabel] }}
                            >
                                {photo.qualityScore}
                            </span>
                            <span
                                className="candidate-card__label"
                                style={{ color: QUALITY_COLORS[photo.qualityLabel] }}
                            >
                                {photo.qualityLabel}
                            </span>
                        </div>

                        {/* Flags */}
                        {photo.flags.length > 0 && (
                            <div className="candidate-card__flags">
                                {photo.flags.map((flag, fi) => (
                                    <span
                                        key={fi}
                                        className={`candidate-card__flag candidate-card__flag--${flag.severity}`}
                                        title={flag.message}
                                    >
                                        {flag.icon}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                ))}

                {/* Empty upload slots */}
                {Array.from({ length: emptySlots }).map((_, i) => (
                    <label key={`empty-${i}`} className="candidate-card candidate-card--empty">
                        <input
                            type="file"
                            accept="image/jpeg,image/png"
                            onChange={handleFileChange}
                            className="candidate-card__input"
                            disabled={disabled || scoring}
                        />
                        <div className="candidate-card__upload-icon">
                            {scoring && i === 0 ? (
                                <div className="spinner spinner--sm" />
                            ) : (
                                <>
                                    <span className="candidate-card__plus">+</span>
                                    <span className="candidate-card__upload-text">Yükle</span>
                                </>
                            )}
                        </div>
                    </label>
                ))}
            </div>
        </div>
    );
}
