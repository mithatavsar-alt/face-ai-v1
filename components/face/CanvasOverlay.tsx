"use client";

import React, { useEffect, useRef } from "react";
import { NormalizedLandmark } from "@mediapipe/tasks-vision";
import {
    JAWLINE_CONTOUR,
    LIPS_LANDMARKS,
    NASOLABIAL_LANDMARKS,
    PERIORBITAL_LANDMARKS,
    REGION_COLORS,
} from "@/lib/landmarks";

interface CanvasOverlayProps {
    image: HTMLImageElement | null;
    landmarks: NormalizedLandmark[] | null;
    showLandmarks: boolean;
    showRegions: boolean;
    width: number;
    height: number;
}

export default function CanvasOverlay({
    image,
    landmarks,
    showLandmarks,
    showRegions,
    width,
    height,
}: CanvasOverlayProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !image) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // Set canvas size to match image
        canvas.width = width;
        canvas.height = height;

        // Clear
        ctx.clearRect(0, 0, width, height);

        // Draw image
        ctx.drawImage(image, 0, 0, width, height);

        if (!landmarks || landmarks.length === 0) return;

        const scaleX = width;
        const scaleY = height;

        // Draw region overlays
        if (showRegions) {
            drawJawline(ctx, landmarks, scaleX, scaleY);
            drawLips(ctx, landmarks, scaleX, scaleY);
            drawNasolabial(ctx, landmarks, scaleX, scaleY);
            drawPeriorbital(ctx, landmarks, scaleX, scaleY);
        }

        // Draw landmark points
        if (showLandmarks) {
            drawLandmarkPoints(ctx, landmarks, scaleX, scaleY);
        }
    }, [image, landmarks, showLandmarks, showRegions, width, height]);

    return (
        <canvas
            ref={canvasRef}
            className="canvas-overlay"
            id="face-canvas-overlay"
            style={{ width: "100%", height: "auto", maxWidth: width }}
        />
    );
}

function drawLandmarkPoints(
    ctx: CanvasRenderingContext2D,
    landmarks: NormalizedLandmark[],
    scaleX: number,
    scaleY: number
) {
    ctx.fillStyle = "rgba(6, 182, 212, 0.6)"; // Teal accent
    landmarks.forEach((lm) => {
        const x = lm.x * scaleX;
        const y = lm.y * scaleY;
        ctx.beginPath();
        ctx.arc(x, y, 1.2, 0, 2 * Math.PI);
        ctx.fill();
    });
}

function drawPolyline(
    ctx: CanvasRenderingContext2D,
    landmarks: NormalizedLandmark[],
    indices: number[],
    scaleX: number,
    scaleY: number,
    color: string,
    lineWidth: number = 2,
    close: boolean = false
) {
    if (indices.length < 2) return;

    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    const first = landmarks[indices[0]];
    ctx.moveTo(first.x * scaleX, first.y * scaleY);

    for (let i = 1; i < indices.length; i++) {
        const lm = landmarks[indices[i]];
        ctx.lineTo(lm.x * scaleX, lm.y * scaleY);
    }

    if (close) ctx.closePath();
    ctx.stroke();
}

function drawFilledPolygon(
    ctx: CanvasRenderingContext2D,
    landmarks: NormalizedLandmark[],
    indices: number[],
    scaleX: number,
    scaleY: number,
    fillColor: string
) {
    if (indices.length < 3) return;

    ctx.beginPath();
    ctx.fillStyle = fillColor;

    const first = landmarks[indices[0]];
    ctx.moveTo(first.x * scaleX, first.y * scaleY);

    for (let i = 1; i < indices.length; i++) {
        const lm = landmarks[indices[i]];
        ctx.lineTo(lm.x * scaleX, lm.y * scaleY);
    }

    ctx.closePath();
    ctx.fill();
}

function drawJawline(
    ctx: CanvasRenderingContext2D,
    landmarks: NormalizedLandmark[],
    scaleX: number,
    scaleY: number
) {
    drawPolyline(ctx, landmarks, JAWLINE_CONTOUR, scaleX, scaleY, REGION_COLORS.jawline, 2.5);
}

function drawLips(
    ctx: CanvasRenderingContext2D,
    landmarks: NormalizedLandmark[],
    scaleX: number,
    scaleY: number
) {
    // Outer lips
    drawPolyline(ctx, landmarks, LIPS_LANDMARKS.upperOuter, scaleX, scaleY, REGION_COLORS.lips, 2, false);
    drawPolyline(ctx, landmarks, LIPS_LANDMARKS.lowerOuter, scaleX, scaleY, REGION_COLORS.lips, 2, false);
}

function drawNasolabial(
    ctx: CanvasRenderingContext2D,
    landmarks: NormalizedLandmark[],
    scaleX: number,
    scaleY: number
) {
    drawFilledPolygon(ctx, landmarks, NASOLABIAL_LANDMARKS.left, scaleX, scaleY, REGION_COLORS.nasolabial);
    drawFilledPolygon(ctx, landmarks, NASOLABIAL_LANDMARKS.right, scaleX, scaleY, REGION_COLORS.nasolabial);
}

function drawPeriorbital(
    ctx: CanvasRenderingContext2D,
    landmarks: NormalizedLandmark[],
    scaleX: number,
    scaleY: number
) {
    const allGroups = [
        PERIORBITAL_LANDMARKS.left_upper,
        PERIORBITAL_LANDMARKS.left_lower,
        PERIORBITAL_LANDMARKS.right_upper,
        PERIORBITAL_LANDMARKS.right_lower,
    ];
    allGroups.forEach((group) => {
        drawPolyline(ctx, landmarks, group, scaleX, scaleY, REGION_COLORS.periorbital, 1.5);
    });
}
