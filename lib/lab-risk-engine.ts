// ═══════════════════════════════════════════
// Lab Risk Engine
// ═══════════════════════════════════════════

import type { LabEntry, LabFlag, LabRiskResult } from "./types";
import labData from "@/data/lab-reference-ranges.json";

interface LabRefRange {
    code: string;
    name: string;
    unit: string;
    normalRange: { min: number; max: number };
    aestheticNote: string;
    category: string;
}

const LAB_REFS: LabRefRange[] = labData.tests;

const MAX_LAB_DAYS = 90; // Labs older than 90 days are considered expired

function daysSince(dateStr: string): number {
    const d = new Date(dateStr);
    const now = new Date();
    return Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
}

export function evaluateLab(entry: LabEntry): LabFlag | null {
    const ref = LAB_REFS.find((r) => r.code === entry.testCode);
    if (!ref) return null;

    const daysOld = daysSince(entry.date);
    const isExpired = daysOld > MAX_LAB_DAYS;
    const { min, max } = ref.normalRange;

    let riskLevel: "red" | "yellow" | "green" = "green";
    let message = "Normal aralıkta";
    let recommendation = "";

    if (entry.value < min) {
        const deviation = ((min - entry.value) / min) * 100;
        if (deviation > 30) {
            riskLevel = "red";
            message = `Ciddi düşük: ${entry.value} ${ref.unit} (referans: ${min}-${max})`;
            recommendation = `${ref.name} ciddi düşük. İşlem öncesi uzman konsültasyonu önerilir.`;
        } else {
            riskLevel = "yellow";
            message = `Düşük: ${entry.value} ${ref.unit} (referans: ${min}-${max})`;
            recommendation = `${ref.name} düşük. Takip ve takviye önerilir.`;
        }
    } else if (entry.value > max) {
        const deviation = ((entry.value - max) / max) * 100;
        if (deviation > 30) {
            riskLevel = "red";
            message = `Ciddi yüksek: ${entry.value} ${ref.unit} (referans: ${min}-${max})`;
            recommendation = `${ref.name} ciddi yüksek. İşlem ertelenmeli, uzman değerlendirmesi gerekli.`;
        } else {
            riskLevel = "yellow";
            message = `Yüksek: ${entry.value} ${ref.unit} (referans: ${min}-${max})`;
            recommendation = `${ref.name} yüksek. Kontrol ve takip önerilir.`;
        }
    }

    if (isExpired && riskLevel === "green") {
        riskLevel = "yellow";
        message = `Sonuç ${daysOld} gün önce — güncellenmesi önerilir`;
        recommendation = "Tahlil sonuçları 90 günden eski. Yeni tahlil önerilir.";
    }

    return {
        testCode: entry.testCode,
        testName: ref.name,
        value: entry.value,
        unit: ref.unit,
        normalRange: `${min}-${max}`,
        riskLevel,
        message,
        recommendation: recommendation || ref.aestheticNote,
        daysOld,
        isExpired,
    };
}

export function evaluateAllLabs(entries: LabEntry[]): LabRiskResult {
    const flags: LabFlag[] = [];

    for (const entry of entries) {
        const flag = evaluateLab(entry);
        if (flag) flags.push(flag);
    }

    // Overall risk = worst individual risk
    let overallRisk: "red" | "yellow" | "green" = "green";
    if (flags.some((f) => f.riskLevel === "red")) overallRisk = "red";
    else if (flags.some((f) => f.riskLevel === "yellow")) overallRisk = "yellow";

    const redCount = flags.filter((f) => f.riskLevel === "red").length;
    const yellowCount = flags.filter((f) => f.riskLevel === "yellow").length;
    const greenCount = flags.filter((f) => f.riskLevel === "green").length;

    let summary = `${flags.length} tahlil değerlendirildi. `;
    if (redCount > 0) summary += `⛔ ${redCount} kritik, `;
    if (yellowCount > 0) summary += `⚠ ${yellowCount} dikkat gerektiren, `;
    summary += `✓ ${greenCount} normal.`;

    return {
        overallRisk,
        flags,
        summary,
        lastUpdated: new Date().toISOString(),
    };
}

export function getLabReference(testCode: string): LabRefRange | undefined {
    return LAB_REFS.find((r) => r.code === testCode);
}

export function getAllLabCodes(): { code: string; name: string; category: string }[] {
    return LAB_REFS.map((r) => ({ code: r.code, name: r.name, category: r.category }));
}
