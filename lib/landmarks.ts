// ═══════════════════════════════════════════
// Face Region Landmark Index Maps
// ═══════════════════════════════════════════

// FOREHEAD (Alın) — Frontalis kası
export const FOREHEAD_LANDMARKS = {
    left: [70, 63, 105, 66, 107, 55, 65],
    right: [300, 293, 334, 296, 336, 285, 295],
    center: [10, 151, 9, 8],
};

// GLABELLA — Corrugator + Procerus kasları
export const GLABELLA_LANDMARKS = {
    left: [66, 107, 69, 104, 68, 71],
    right: [296, 336, 299, 333, 298, 301],
    center: [9, 8, 168, 6, 197, 195],
};

// PERIORBITAL (Göz Çevresi) — Orbicularis oculi
export const PERIORBITAL_LANDMARKS = {
    left_upper: [246, 161, 160, 159, 158, 157, 173],
    left_lower: [33, 7, 163, 144, 145, 153, 154, 155],
    right_upper: [466, 388, 387, 386, 385, 384, 398],
    right_lower: [263, 249, 390, 373, 374, 380, 381, 382],
};

// NASOLABIAL (Nasolabial Fold Bölgesi)
export const NASOLABIAL_LANDMARKS = {
    left: [48, 64, 98, 97, 2, 326, 61],
    right: [278, 294, 327, 326, 2, 97, 291],
};

// PERIORAL (Ağız Çevresi) — Orbicularis oris
export const PERIORAL_LANDMARKS = {
    upper: [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291],
    lower: [291, 375, 321, 405, 314, 17, 84, 181, 91, 146, 61],
    corners: { left: 61, right: 291 },
};

// JAWLINE (Çene Hattı) — Masseter + Platysma
export const JAWLINE_LANDMARKS = {
    left: [132, 93, 234, 127, 162, 21, 54, 103, 67, 109],
    right: [361, 288, 454, 356, 389, 251, 284, 332, 297, 338],
    chin: [152, 148, 176, 149, 150, 136, 172, 58, 377, 400, 378, 379, 365, 397],
};

// LIPS — Overlay drawing
export const LIPS_LANDMARKS = {
    upperOuter: [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291],
    lowerOuter: [291, 375, 321, 405, 314, 17, 84, 181, 91, 146, 61],
    upperInner: [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308],
    lowerInner: [308, 324, 318, 402, 317, 14, 87, 178, 88, 95, 78],
};

// SYMMETRY PAIRS — Sol/Sağ landmark çiftleri
export const SYMMETRY_PAIRS: [number, number][] = [
    // Göz
    [33, 263], [160, 387], [158, 385], [133, 362], [153, 380],
    // Kaş
    [70, 300], [63, 293], [105, 334], [66, 296], [107, 336],
    // Burun
    [48, 278], [64, 294],
    // Ağız
    [61, 291], [40, 270], [37, 267],
    // Çene
    [132, 361], [93, 323], [172, 397], [58, 288],
];

// MIDLINE — Yüz merkez çizgisi referansları
export const MIDLINE_LANDMARKS = [10, 151, 9, 8, 168, 6, 197, 195, 5, 4, 1, 2, 164, 0, 17, 18, 152];

// Jawline contour for drawing (sol kulak → çene → sağ kulak)
export const JAWLINE_CONTOUR = [
    132, 93, 234, 127, 162, 21, 54, 103, 67, 109,
    10,
    338, 297, 332, 284, 251, 389, 356, 454, 288, 361,
];

// All region indices for quality check (flat array)
export function getAllRegionIndices(): number[] {
    const all = new Set<number>();
    const addArr = (arr: number[]) => arr.forEach((i) => all.add(i));

    addArr(FOREHEAD_LANDMARKS.left);
    addArr(FOREHEAD_LANDMARKS.right);
    addArr(FOREHEAD_LANDMARKS.center);
    addArr(PERIORBITAL_LANDMARKS.left_upper);
    addArr(PERIORBITAL_LANDMARKS.left_lower);
    addArr(PERIORBITAL_LANDMARKS.right_upper);
    addArr(PERIORBITAL_LANDMARKS.right_lower);
    addArr(NASOLABIAL_LANDMARKS.left);
    addArr(NASOLABIAL_LANDMARKS.right);
    addArr(PERIORAL_LANDMARKS.upper);
    addArr(PERIORAL_LANDMARKS.lower);
    addArr(JAWLINE_LANDMARKS.left);
    addArr(JAWLINE_LANDMARKS.right);
    addArr(JAWLINE_LANDMARKS.chin);

    return Array.from(all);
}

// Region overlay colors
export const REGION_COLORS = {
    jawline: "rgba(34, 197, 94, 0.7)",       // Green
    lips: "rgba(239, 68, 68, 0.7)",          // Red
    nasolabial: "rgba(59, 130, 246, 0.20)",  // Blue 20%
    periorbital: "rgba(168, 85, 247, 0.25)", // Purple 25%
    forehead: "rgba(245, 158, 11, 0.25)",    // Amber 25%
    glabella: "rgba(236, 72, 153, 0.25)",    // Pink 25%
};
