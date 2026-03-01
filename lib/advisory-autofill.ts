// ═══════════════════════════════════════════
// Region Metrics → Advisory Auto-Fill Bridge
// ═══════════════════════════════════════════
// Maps face analysis scores (0-1) to advisory form parameters
// per Improvements3.md specification

import type { InjectionInput, FacialRegion } from "./injection-advisory";

export interface RegionMetrics {
    severity_score: number;      // 0–1
    muscle_activity_score: number; // 0–1
    volume_loss_score: number;   // 0–1
    asymmetry_index: number;     // 0–1
    region_confidence: number;   // 0–1
}

export interface AutoFillResult {
    bolge: string;
    taraf: "Sol" | "Sağ" | "Bilateral";
    siddet: "Hafif" | "Orta" | "Şiddetli";
    kas_gucu: "Zayıf" | "Orta" | "Güçlü";
    hacim_kaybi: "Düşük" | "Orta" | "Yüksek";
    asimetri: "Yok" | "Hafif" | "Orta" | "Belirgin";
    confidence: "Düşük" | "Orta" | "Yüksek";
    right_left_adjustment_needed: boolean;
}

// ── Score mapping functions ──

function mapSeverity(score: number): InjectionInput["severity"] {
    if (score <= 0.3) return "mild";
    if (score <= 0.6) return "moderate";
    return "severe";
}

function mapSeverityTR(score: number): AutoFillResult["siddet"] {
    if (score <= 0.3) return "Hafif";
    if (score <= 0.6) return "Orta";
    return "Şiddetli";
}

function mapMuscle(score: number): InjectionInput["muscleStrength"] {
    if (score < 0.35) return "weak";
    if (score <= 0.65) return "moderate";
    return "strong";
}

function mapMuscleTR(score: number): AutoFillResult["kas_gucu"] {
    if (score < 0.35) return "Zayıf";
    if (score <= 0.65) return "Orta";
    return "Güçlü";
}

function mapVolumeLoss(score: number): InjectionInput["volumeLoss"] {
    if (score <= 0.3) return "low";
    if (score <= 0.6) return "moderate";
    return "high";
}

function mapVolumeLossTR(score: number): AutoFillResult["hacim_kaybi"] {
    if (score <= 0.3) return "Düşük";
    if (score <= 0.6) return "Orta";
    return "Yüksek";
}

function mapAsymmetry(score: number): InjectionInput["asymmetry"] {
    if (score < 0.10) return "none";
    if (score <= 0.20) return "mild";
    if (score <= 0.35) return "moderate";
    return "significant";
}

function mapAsymmetryTR(score: number): AutoFillResult["asimetri"] {
    if (score < 0.10) return "Yok";
    if (score <= 0.20) return "Hafif";
    if (score <= 0.35) return "Orta";
    return "Belirgin";
}

function mapConfidenceTR(score: number): AutoFillResult["confidence"] {
    if (score < 0.4) return "Düşük";
    if (score <= 0.7) return "Orta";
    return "Yüksek";
}

// ── Region name mapping ──

const REGION_MAP: Record<string, FacialRegion> = {
    forehead: "forehead",
    glabella: "glabella",
    periorbital: "periorbital",
    temple: "temple",
    midface: "midface",
    nasolabial: "nasolabial",
    perioral: "perioral",
    jawline: "jawline",
    chin: "chin",
    neck: "neck",
};

const REGION_TR: Record<string, string> = {
    forehead: "Alın",
    glabella: "Glabella",
    periorbital: "Göz Çevresi",
    temple: "Şakak",
    midface: "Orta Yüz",
    nasolabial: "Nasolabial Oluk",
    perioral: "Dudak Çevresi",
    jawline: "Çene Hattı",
    chin: "Çene Ucu",
    neck: "Boyun",
};

// ── Main auto-fill function ──

export function generateAutoFillJSON(
    selectedRegion: string,
    metrics: RegionMetrics,
    selectedSide: "LEFT" | "RIGHT" | "BILATERAL" = "BILATERAL"
): AutoFillResult {
    const taraf = selectedSide === "LEFT" ? "Sol" : selectedSide === "RIGHT" ? "Sağ" : "Bilateral";

    return {
        bolge: REGION_TR[selectedRegion] || selectedRegion,
        taraf,
        siddet: mapSeverityTR(metrics.severity_score),
        kas_gucu: mapMuscleTR(metrics.muscle_activity_score),
        hacim_kaybi: mapVolumeLossTR(metrics.volume_loss_score),
        asimetri: mapAsymmetryTR(metrics.asymmetry_index),
        confidence: mapConfidenceTR(metrics.region_confidence),
        right_left_adjustment_needed: metrics.asymmetry_index > 0.10,
    };
}

export function metricsToInjectionInput(
    selectedRegion: string,
    metrics: RegionMetrics,
    patientAge: number,
    patientGender: "female" | "male",
    previousTreatment?: string
): InjectionInput {
    return {
        region: REGION_MAP[selectedRegion] || "forehead",
        severity: mapSeverity(metrics.severity_score),
        muscleStrength: mapMuscle(metrics.muscle_activity_score),
        volumeLoss: mapVolumeLoss(metrics.volume_loss_score),
        asymmetry: mapAsymmetry(metrics.asymmetry_index),
        gender: patientGender,
        age: patientAge,
        previousTreatment,
    };
}

// ── Derive metrics from mimic analysis RegionDelta ──

export function regionDeltaToMetrics(
    delta: { maxDisplacement: number; activityLevel: string; asymmetryRatio: number }
): RegionMetrics {
    // maxDisplacement is typically 0-15 range (percentage of face height)
    const severity = Math.min(delta.maxDisplacement / 10, 1);

    // activityLevel → muscle score
    const muscleMap: Record<string, number> = { low: 0.2, moderate: 0.5, high: 0.85 };
    const muscle = muscleMap[delta.activityLevel] ?? 0.5;

    // Volume loss is estimated inversely from displacement in some regions
    const volumeLoss = Math.min(severity * 0.8, 1);

    // asymmetryRatio is already 0-1
    const asymmetry = Math.min(delta.asymmetryRatio, 1);

    // Confidence based on data quality
    const confidence = delta.maxDisplacement > 0 ? 0.75 : 0.3;

    return {
        severity_score: Math.round(severity * 100) / 100,
        muscle_activity_score: Math.round(muscle * 100) / 100,
        volume_loss_score: Math.round(volumeLoss * 100) / 100,
        asymmetry_index: Math.round(asymmetry * 100) / 100,
        region_confidence: confidence,
    };
}
