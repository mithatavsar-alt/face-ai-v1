// ═══════════════════════════════════════════
// Dynamic Mimic Analysis — Pose Comparison Logic
// ═══════════════════════════════════════════

import { NormalizedLandmark } from "@mediapipe/tasks-vision";
import {
    FOREHEAD_LANDMARKS,
    GLABELLA_LANDMARKS,
    PERIORBITAL_LANDMARKS,
    NASOLABIAL_LANDMARKS,
    PERIORAL_LANDMARKS,
    JAWLINE_LANDMARKS,
} from "./landmarks";
import type { PoseData, RegionDelta, MimicAnalysisResult, SymmetryScore } from "./types";

// ── Region Index Helpers ──

function getRegionIndices(region: string): { left: number[]; right: number[] } {
    switch (region) {
        case "forehead":
            return { left: FOREHEAD_LANDMARKS.left, right: FOREHEAD_LANDMARKS.right };
        case "glabella":
            return { left: GLABELLA_LANDMARKS.left, right: GLABELLA_LANDMARKS.right };
        case "periorbital":
            return {
                left: [...PERIORBITAL_LANDMARKS.left_upper, ...PERIORBITAL_LANDMARKS.left_lower],
                right: [...PERIORBITAL_LANDMARKS.right_upper, ...PERIORBITAL_LANDMARKS.right_lower],
            };
        case "nasolabial":
            return { left: NASOLABIAL_LANDMARKS.left, right: NASOLABIAL_LANDMARKS.right };
        case "perioral":
            return { left: PERIORAL_LANDMARKS.upper, right: PERIORAL_LANDMARKS.lower };
        case "jawline":
            return { left: JAWLINE_LANDMARKS.left, right: JAWLINE_LANDMARKS.right };
        default:
            return { left: [], right: [] };
    }
}

const REGION_NAMES_TR: Record<string, string> = {
    forehead: "Alın",
    glabella: "Glabella",
    periorbital: "Göz Çevresi",
    nasolabial: "Nasolabial",
    perioral: "Ağız Çevresi",
    jawline: "Çene Hattı",
};

// ── Core Computation ──

function euclideanDistance(a: NormalizedLandmark, b: NormalizedLandmark): number {
    return Math.sqrt(
        (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + ((a.z ?? 0) - (b.z ?? 0)) ** 2
    );
}

function getFaceHeight(landmarks: NormalizedLandmark[]): number {
    // Top of forehead (10) to chin (152)
    const top = landmarks[10];
    const bottom = landmarks[152];
    return euclideanDistance(top, bottom);
}

export function computeRegionDelta(
    neutralLandmarks: NormalizedLandmark[],
    expressionLandmarks: NormalizedLandmark[],
    region: string
): RegionDelta {
    const { left, right } = getRegionIndices(region);
    const allIndices = [...left, ...right];
    const faceHeight = getFaceHeight(neutralLandmarks);

    // Compute displacements
    const displacements: number[] = [];
    const yDisplacements: number[] = [];
    const xDisplacements: number[] = [];

    for (const idx of allIndices) {
        if (idx >= neutralLandmarks.length || idx >= expressionLandmarks.length) continue;
        const n = neutralLandmarks[idx];
        const e = expressionLandmarks[idx];
        const dist = euclideanDistance(n, e);
        displacements.push(dist);
        yDisplacements.push(e.y - n.y);
        xDisplacements.push(e.x - n.x);
    }

    const maxDisplacement = displacements.length > 0 ? Math.max(...displacements) : 0;
    const avgDisplacement = displacements.length > 0
        ? displacements.reduce((a, b) => a + b, 0) / displacements.length
        : 0;

    // Normalize to face height percentage
    const normalizedDisplacement = faceHeight > 0 ? (avgDisplacement / faceHeight) * 100 : 0;

    // Direction
    const avgY = yDisplacements.length > 0
        ? yDisplacements.reduce((a, b) => a + b, 0) / yDisplacements.length
        : 0;
    const avgX = xDisplacements.length > 0
        ? xDisplacements.reduce((a, b) => a + b, 0) / xDisplacements.length
        : 0;

    let direction: "up" | "down" | "lateral" | "mixed" = "mixed";
    if (Math.abs(avgY) > Math.abs(avgX) * 1.5) {
        direction = avgY < 0 ? "up" : "down";
    } else if (Math.abs(avgX) > Math.abs(avgY) * 1.5) {
        direction = "lateral";
    }

    // Activity level
    let activityLevel: "low" | "moderate" | "high" = "low";
    if (normalizedDisplacement > 5) activityLevel = "high";
    else if (normalizedDisplacement > 2) activityLevel = "moderate";

    // Asymmetry: compare left vs right displacements
    let asymmetryRatio = 0;
    if (left.length > 0 && right.length > 0) {
        const leftDisp = left
            .filter((i) => i < neutralLandmarks.length && i < expressionLandmarks.length)
            .map((i) => euclideanDistance(neutralLandmarks[i], expressionLandmarks[i]));
        const rightDisp = right
            .filter((i) => i < neutralLandmarks.length && i < expressionLandmarks.length)
            .map((i) => euclideanDistance(neutralLandmarks[i], expressionLandmarks[i]));

        const leftAvg = leftDisp.length > 0 ? leftDisp.reduce((a, b) => a + b, 0) / leftDisp.length : 0;
        const rightAvg = rightDisp.length > 0 ? rightDisp.reduce((a, b) => a + b, 0) / rightDisp.length : 0;
        const maxAvg = Math.max(leftAvg, rightAvg);
        asymmetryRatio = maxAvg > 0 ? Math.abs(leftAvg - rightAvg) / maxAvg : 0;
    }

    return {
        region,
        regionTR: REGION_NAMES_TR[region] || region,
        neutralBaseline: allIndices,
        maxDisplacement: Math.round(maxDisplacement * 10000) / 100,
        direction,
        activityLevel,
        asymmetryRatio: Math.round(asymmetryRatio * 100) / 100,
    };
}

function computeSymmetry(
    neutralLandmarks: NormalizedLandmark[],
    expressionLandmarks: NormalizedLandmark[],
    leftIndices: number[],
    rightIndices: number[]
): SymmetryScore {
    const leftMags = leftIndices
        .filter((i) => i < neutralLandmarks.length && i < expressionLandmarks.length)
        .map((i) => euclideanDistance(neutralLandmarks[i], expressionLandmarks[i]));
    const rightMags = rightIndices
        .filter((i) => i < neutralLandmarks.length && i < expressionLandmarks.length)
        .map((i) => euclideanDistance(neutralLandmarks[i], expressionLandmarks[i]));

    const leftMagnitude = leftMags.length > 0 ? leftMags.reduce((a, b) => a + b, 0) / leftMags.length : 0;
    const rightMagnitude = rightMags.length > 0 ? rightMags.reduce((a, b) => a + b, 0) / rightMags.length : 0;
    const maxMag = Math.max(leftMagnitude, rightMagnitude);
    const ratio = maxMag > 0 ? Math.abs(leftMagnitude - rightMagnitude) / maxMag : 0;

    return {
        overall: Math.round((1 - ratio) * 100),
        leftMagnitude: Math.round(leftMagnitude * 10000) / 100,
        rightMagnitude: Math.round(rightMagnitude * 10000) / 100,
        ratio: Math.round(ratio * 100) / 100,
    };
}

// ── Main Analysis Function ──

export function analyzeMimicMovement(
    neutralPose: PoseData,
    poses: PoseData[]
): MimicAnalysisResult {
    const neutral = neutralPose.landmarks;
    const regions = ["forehead", "glabella", "periorbital", "nasolabial", "perioral", "jawline"];

    // Find specific poses
    const smilePose = poses.find((p) => p.poseType === "smile");
    const browRaisePose = poses.find((p) => p.poseType === "brow_raise");
    const frownPose = poses.find((p) => p.poseType === "frown");

    // Compute deltas using the most relevant pose per region
    const regionDeltas: Record<string, RegionDelta> = {};
    for (const region of regions) {
        let bestPose = smilePose || poses[0];
        if (region === "forehead") bestPose = browRaisePose || bestPose;
        if (region === "glabella") bestPose = frownPose || bestPose;
        if (region === "nasolabial") bestPose = smilePose || bestPose;

        if (bestPose) {
            regionDeltas[region] = computeRegionDelta(neutral, bestPose.landmarks, region);
        } else {
            regionDeltas[region] = {
                region,
                regionTR: REGION_NAMES_TR[region] || region,
                neutralBaseline: [],
                maxDisplacement: 0,
                direction: "mixed",
                activityLevel: "low",
                asymmetryRatio: 0,
            };
        }
    }

    // Symmetry per expression
    const computeSym = (pose: PoseData | undefined) => {
        if (!pose) return { overall: 100, leftMagnitude: 0, rightMagnitude: 0, ratio: 0 };
        return computeSymmetry(
            neutral,
            pose.landmarks,
            [...NASOLABIAL_LANDMARKS.left, ...PERIORAL_LANDMARKS.upper.slice(0, 5)],
            [...NASOLABIAL_LANDMARKS.right, ...PERIORAL_LANDMARKS.upper.slice(5)]
        );
    };

    return {
        regions: {
            forehead: regionDeltas.forehead,
            glabella: regionDeltas.glabella,
            periorbital: regionDeltas.periorbital,
            nasolabial: regionDeltas.nasolabial,
            perioral: regionDeltas.perioral,
            jawline: regionDeltas.jawline,
        },
        symmetry: {
            smile: computeSym(smilePose),
            browRaise: computeSym(browRaisePose),
            frown: computeSym(frownPose),
        },
    };
}
