// ═══════════════════════════════════════════
// Image Quality Gate
// ═══════════════════════════════════════════

import { QualityFlags } from "./types";

const MIN_RESOLUTION = 400;
const MIN_FACE_RATIO = 0.15;  // Face must be at least 15% of image
const MAX_FACE_RATIO = 0.95;  // Face must not fill more than 95%

export function checkImageQuality(
    image: HTMLImageElement,
    faceCount: number,
    faceBounds?: { x: number; y: number; width: number; height: number }
): QualityFlags {
    const warnings: string[] = [];

    // Resolution check
    const resolutionOk = image.naturalWidth >= MIN_RESOLUTION && image.naturalHeight >= MIN_RESOLUTION;
    if (!resolutionOk) {
        warnings.push(`Çözünürlük düşük (min ${MIN_RESOLUTION}px). Mevcut: ${image.naturalWidth}×${image.naturalHeight}`);
    }

    // Face detection check
    const hasface = faceCount > 0;
    if (!hasface) {
        warnings.push("Fotoğrafta yüz tespit edilemedi");
    }

    // Single face check
    const isSingleFace = faceCount === 1;
    if (faceCount > 1) {
        warnings.push(`${faceCount} yüz tespit edildi. Tek yüz gerekli.`);
    }

    // Brightness check (basic via canvas sampling)
    const brightnessOk = checkBrightness(image);
    if (!brightnessOk) {
        warnings.push("Görüntü çok karanlık. Daha iyi aydınlatma önerilir.");
    }

    // Face size check
    let faceSize: "too_small" | "ok" | "too_large" = "ok";
    if (faceBounds) {
        const faceRatio = (faceBounds.width * faceBounds.height) / (image.naturalWidth * image.naturalHeight);
        if (faceRatio < MIN_FACE_RATIO) {
            faceSize = "too_small";
            warnings.push("Yüz fotoğrafta çok küçük. Daha yakın çekim önerilir.");
        } else if (faceRatio > MAX_FACE_RATIO) {
            faceSize = "too_large";
            warnings.push("Yüz fotoğrafın tamamını kaplıyor. Biraz uzaklaşın.");
        }
    }

    const overallPass = resolutionOk && hasface && isSingleFace;

    return {
        hasface,
        isSingleFace,
        resolutionOk,
        brightnessOk,
        faceSize,
        overallPass,
        warnings,
    };
}

function checkBrightness(image: HTMLImageElement): boolean {
    try {
        const canvas = document.createElement("canvas");
        const size = 100; // Sample at small size for performance
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return true;

        ctx.drawImage(image, 0, 0, size, size);
        const imageData = ctx.getImageData(0, 0, size, size);
        const data = imageData.data;

        let totalBrightness = 0;
        const pixelCount = data.length / 4;

        for (let i = 0; i < data.length; i += 4) {
            // Perceived brightness formula
            totalBrightness += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        }

        const avgBrightness = totalBrightness / pixelCount;
        return avgBrightness > 40; // Threshold for "too dark"
    } catch {
        return true; // If we can't check, assume ok
    }
}
