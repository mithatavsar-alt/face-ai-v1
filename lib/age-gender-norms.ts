// ═══════════════════════════════════════════
// Age–Gender Normative Comparison
// ═══════════════════════════════════════════

import normData from "@/data/normative-references.json";
import type { NormComparison, AestheticHarmonyScore } from "./types";

interface NormGroup {
    ageRange: string;
    gender: string;
    symmetry: { mean: number; std: number };
    proportions: { mean: number; std: number };
    balance: { mean: number; std: number };
    harmonyRange: { low: number; median: number; high: number };
}

const NORM_GROUPS: NormGroup[] = normData.groups;

function getAgeRange(age: number): string {
    if (age <= 35) return "20-35";
    if (age <= 50) return "36-50";
    return "51-65";
}

function zScoreToPercentile(z: number): number {
    // Approximation of the normal CDF
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const d = 0.3989422804 * Math.exp(-z * z / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return z > 0 ? Math.round((1 - p) * 100) : Math.round(p * 100);
}

function interpretPercentile(percentile: number): string {
    if (percentile >= 85) return "Yaş grubunun üzerinde — çok iyi";
    if (percentile >= 60) return "Yaş ortalamasının üzerinde";
    if (percentile >= 40) return "Yaş ortalaması civarında";
    if (percentile >= 20) return "Yaş ortalamasının altında";
    return "Yaş grubunun altında — iyileştirme potansiyeli yüksek";
}

export function compareToNorms(
    harmonyScore: AestheticHarmonyScore,
    age: number,
    gender: "K" | "E"
): NormComparison {
    const ageRange = getAgeRange(age);
    const group = NORM_GROUPS.find(
        (g) => g.ageRange === ageRange && g.gender === gender
    );

    if (!group) {
        return {
            symmetry: {
                patientScore: harmonyScore.components.symmetry.score,
                groupMean: 75,
                percentile: 50,
                interpretation: "Karşılaştırma verisi bulunamadı",
            },
            proportions: {
                patientScore: harmonyScore.components.proportions.score,
                groupMean: 70,
                percentile: 50,
                interpretation: "Karşılaştırma verisi bulunamadı",
            },
        };
    }

    const symZ = (harmonyScore.components.symmetry.score - group.symmetry.mean) / group.symmetry.std;
    const propZ = (harmonyScore.components.proportions.score - group.proportions.mean) / group.proportions.std;

    const symPercentile = zScoreToPercentile(symZ);
    const propPercentile = zScoreToPercentile(propZ);

    return {
        symmetry: {
            patientScore: harmonyScore.components.symmetry.score,
            groupMean: group.symmetry.mean,
            percentile: symPercentile,
            interpretation: interpretPercentile(symPercentile),
        },
        proportions: {
            patientScore: harmonyScore.components.proportions.score,
            groupMean: group.proportions.mean,
            percentile: propPercentile,
            interpretation: interpretPercentile(propPercentile),
        },
    };
}
