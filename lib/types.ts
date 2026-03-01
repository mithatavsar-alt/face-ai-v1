// ═══════════════════════════════════════════
// Antigravity Dynamic Face AI — Type Definitions
// ═══════════════════════════════════════════

import { NormalizedLandmark } from "@mediapipe/tasks-vision";

// ── Phase 1: Foundation ──

export interface QualityFlags {
    hasface: boolean;
    isSingleFace: boolean;
    resolutionOk: boolean;
    brightnessOk: boolean;
    faceSize: "too_small" | "ok" | "too_large";
    overallPass: boolean;
    warnings: string[];
}

export interface Phase1Result {
    landmarks: NormalizedLandmark[];
    faceCount: number;
    inferenceMs: number;
    imageSize: { width: number; height: number };
    qualityFlags: QualityFlags;
    timestamp: string;
}

export interface MetricsPayload {
    timestamp: string;
    inferenceMs: number;
    faceCount: number;
    landmarkCount: number;
    imageWidth: number;
    imageHeight: number;
    qualityFlags: QualityFlags;
}

// ── Phase 2: Intelligence ──

export type PoseType = "neutral" | "smile" | "brow_raise" | "frown" | "lip_purse";

export interface PoseData {
    poseType: PoseType;
    landmarks: NormalizedLandmark[];
    timestamp: string;
    imageDataUrl?: string;
}

export interface RegionDelta {
    region: string;
    regionTR: string;
    neutralBaseline: number[];
    maxDisplacement: number;
    direction: "up" | "down" | "lateral" | "mixed";
    activityLevel: "low" | "moderate" | "high";
    asymmetryRatio: number;
}

export interface SymmetryScore {
    overall: number;
    leftMagnitude: number;
    rightMagnitude: number;
    ratio: number;
}

export interface MimicAnalysisResult {
    regions: {
        forehead: RegionDelta;
        glabella: RegionDelta;
        periorbital: RegionDelta;
        nasolabial: RegionDelta;
        perioral: RegionDelta;
        jawline: RegionDelta;
    };
    symmetry: {
        smile: SymmetryScore;
        browRaise: SymmetryScore;
        frown: SymmetryScore;
    };
}

export type NeedLevel = 0 | 1 | 2 | 3;

export interface RegionalNeed {
    region: string;
    regionTR: string;
    needLevel: NeedLevel;
    needLabel: string;
    findings: string[];
    relatedMuscles: string[];
    color: string;
}

export interface HarmonyComponent {
    score: number;
    weight: number;
    details: string;
    subMetrics: { name: string; value: number; ideal: number }[];
}

export interface AestheticHarmonyScore {
    overall: number;
    components: {
        symmetry: HarmonyComponent;
        proportions: HarmonyComponent;
        balance: HarmonyComponent;
        definition: HarmonyComponent;
    };
    interpretation: string;
    interpretationColor: string;
}

// ── Phase 3: Clinical ──

export interface PatientProfile {
    id: string;
    name: string;
    age: number;
    gender: "K" | "E";
    birthDate?: string;
    skinType?: "I" | "II" | "III" | "IV" | "V" | "VI";
    medicalHistory: {
        allergies: string[];
        medications: string[];
        conditions: string[];
        previousProcedures: string[];
    };
    createdAt: string;
    updatedAt: string;
}

export interface LabEntry {
    testCode: string;
    value: number;
    date: string;
    note?: string;
}

export interface LabFlag {
    testCode: string;
    testName: string;
    value: number;
    unit: string;
    normalRange: string;
    riskLevel: "red" | "yellow" | "green";
    message: string;
    recommendation: string;
    daysOld: number;
    isExpired: boolean;
}

export interface LabRiskResult {
    overallRisk: "red" | "yellow" | "green";
    flags: LabFlag[];
    summary: string;
    lastUpdated: string;
}

export interface NormComparison {
    symmetry: {
        patientScore: number;
        groupMean: number;
        percentile: number;
        interpretation: string;
    };
    proportions: {
        patientScore: number;
        groupMean: number;
        percentile: number;
        interpretation: string;
    };
}

// ── Phase 4: Communication ──

export interface Reminder {
    id: string;
    patientId: string;
    patientName: string;
    type: "follow_up" | "lab_recheck" | "next_session" | "custom";
    typeTR: string;
    scheduledDate: string;
    scheduledTime?: string;
    status: "pending" | "sent" | "completed" | "cancelled";
    message: string;
    whatsappReady: boolean;
    createdAt: string;
    sentAt?: string;
    notes?: string;
}

// ── UI State ──

export interface AnalysisState {
    showLandmarks: boolean;
    showRegions: boolean;
    isAnalyzing: boolean;
    currentResult: Phase1Result | null;
    error: string | null;
}
