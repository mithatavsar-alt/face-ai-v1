// ═══════════════════════════════════════════
// Photo Quality Scoring Engine
// ═══════════════════════════════════════════
// Computes a 0-100 quality score per photo:
//  - brightness (avg pixel luminance)
//  - blur (Laplacian variance estimation)
//  - faceDetected + faceBox/faceSize ratio (via MediaPipe)

export interface CandidatePhoto {
    id: string;
    dataUrl: string;
    image: HTMLImageElement;
    qualityScore: number;
    qualityLabel: "Uygun" | "Orta" | "Zayıf";
    flags: PhotoFlag[];
    faceDetected: boolean;
    brightness: number;
    blurScore: number;
    faceSizeRatio: number;
}

export interface PhotoFlag {
    type: "brightness" | "blur" | "face" | "size" | "resolution";
    icon: string;
    message: string;
    severity: "ok" | "warning" | "error";
}

function computeBrightness(img: HTMLImageElement): { score: number; avg: number } {
    const canvas = document.createElement("canvas");
    const size = 100;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return { score: 100, avg: 128 };

    ctx.drawImage(img, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;

    let totalBrightness = 0;
    const pixelCount = data.length / 4;

    for (let i = 0; i < data.length; i += 4) {
        totalBrightness += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    }

    const avg = totalBrightness / pixelCount;

    // Score: 0 at very dark (< 30) or very bright (> 230), 100 at ~130
    let score: number;
    if (avg < 30) score = (avg / 30) * 40;
    else if (avg > 230) score = ((255 - avg) / 25) * 40;
    else if (avg >= 80 && avg <= 180) score = 100;
    else if (avg < 80) score = 40 + ((avg - 30) / 50) * 60;
    else score = 40 + ((230 - avg) / 50) * 60;

    return { score: Math.max(0, Math.min(100, Math.round(score))), avg: Math.round(avg) };
}

function computeBlurScore(img: HTMLImageElement): number {
    const canvas = document.createElement("canvas");
    const size = 128;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return 100;

    ctx.drawImage(img, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;

    // Convert to grayscale
    const gray: number[] = [];
    for (let i = 0; i < data.length; i += 4) {
        gray.push(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    }

    // Laplacian variance estimation
    let laplacianSum = 0;
    let count = 0;

    for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
            const idx = y * size + x;
            const laplacian =
                -4 * gray[idx] +
                gray[idx - 1] +
                gray[idx + 1] +
                gray[idx - size] +
                gray[idx + size];
            laplacianSum += laplacian * laplacian;
            count++;
        }
    }

    const variance = laplacianSum / count;

    // Map variance to 0-100 score
    // Low variance = blurry, high variance = sharp
    // Typical range: 10 (very blurry) to 2000+ (very sharp)
    if (variance < 20) return 10;
    if (variance > 500) return 100;
    return Math.round(10 + ((variance - 20) / 480) * 90);
}

function computeFaceSizeRatio(
    faceBox: { x: number; y: number; width: number; height: number } | null,
    imgWidth: number,
    imgHeight: number
): number {
    if (!faceBox) return 0;
    return (faceBox.width * faceBox.height) / (imgWidth * imgHeight);
}

export function scorePhoto(
    img: HTMLImageElement,
    faceDetected: boolean,
    faceBox?: { x: number; y: number; width: number; height: number }
): Omit<CandidatePhoto, "id" | "dataUrl" | "image"> {
    const flags: PhotoFlag[] = [];

    // Brightness
    const { score: brightnessScore, avg: brightnessAvg } = computeBrightness(img);
    if (brightnessAvg < 50) {
        flags.push({ type: "brightness", icon: "🌑", message: "Çok karanlık", severity: "warning" });
    } else if (brightnessAvg > 210) {
        flags.push({ type: "brightness", icon: "☀️", message: "Çok parlak", severity: "warning" });
    }

    // Blur
    const blurScore = computeBlurScore(img);
    if (blurScore < 30) {
        flags.push({ type: "blur", icon: "🔍", message: "Bulanık", severity: "error" });
    } else if (blurScore < 60) {
        flags.push({ type: "blur", icon: "🔍", message: "Biraz bulanık", severity: "warning" });
    }

    // Face detection
    if (!faceDetected) {
        flags.push({ type: "face", icon: "👤", message: "Yüz bulunamadı", severity: "error" });
    }

    // Face size
    const faceSizeRatio = computeFaceSizeRatio(faceBox || null, img.naturalWidth, img.naturalHeight);
    if (faceDetected && faceSizeRatio < 0.08) {
        flags.push({ type: "size", icon: "📏", message: "Yüz çok küçük", severity: "warning" });
    } else if (faceDetected && faceSizeRatio > 0.9) {
        flags.push({ type: "size", icon: "📏", message: "Yüz çok büyük", severity: "warning" });
    }

    // Resolution
    if (img.naturalWidth < 400 || img.naturalHeight < 400) {
        flags.push({ type: "resolution", icon: "📐", message: "Düşük çözünürlük", severity: "warning" });
    }

    // Composite score (weighted)
    let qualityScore: number;
    if (!faceDetected) {
        qualityScore = Math.round(brightnessScore * 0.3 + blurScore * 0.3); // Max ~60 without face
    } else {
        const faceSizeScore = faceSizeRatio >= 0.15 && faceSizeRatio <= 0.85 ? 100
            : faceSizeRatio < 0.15 ? (faceSizeRatio / 0.15) * 100
                : ((1 - faceSizeRatio) / 0.15) * 100;

        qualityScore = Math.round(
            brightnessScore * 0.2 +
            blurScore * 0.3 +
            40 + // face detected bonus
            Math.min(faceSizeScore, 100) * 0.1
        );
    }

    qualityScore = Math.max(0, Math.min(100, qualityScore));

    const qualityLabel: CandidatePhoto["qualityLabel"] =
        qualityScore >= 70 ? "Uygun" : qualityScore >= 40 ? "Orta" : "Zayıf";

    return {
        qualityScore,
        qualityLabel,
        flags,
        faceDetected,
        brightness: brightnessAvg,
        blurScore,
        faceSizeRatio,
    };
}
