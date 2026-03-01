// ═══════════════════════════════════════════
// MediaPipe FaceLandmarker Singleton
// ═══════════════════════════════════════════

import { FaceLandmarker, FilesetResolver, type FaceLandmarkerResult } from "@mediapipe/tasks-vision";

let faceLandmarker: FaceLandmarker | null = null;
let isInitializing = false;
let initPromise: Promise<FaceLandmarker> | null = null;

export async function initFaceLandmarker(): Promise<FaceLandmarker> {
    if (faceLandmarker) return faceLandmarker;
    if (isInitializing && initPromise) return initPromise;

    isInitializing = true;

    initPromise = (async () => {
        try {
            const vision = await FilesetResolver.forVisionTasks(
                "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
            );

            faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
                baseOptions: {
                    modelAssetPath: "/models/face_landmarker.task",
                    delegate: "GPU",
                },
                runningMode: "IMAGE",
                numFaces: 1,
                outputFaceBlendshapes: false,
                outputFacialTransformationMatrixes: false,
            });

            return faceLandmarker;
        } catch (error) {
            isInitializing = false;
            initPromise = null;
            throw error;
        }
    })();

    return initPromise;
}

export async function detectLandmarks(
    imageElement: HTMLImageElement
): Promise<{ result: FaceLandmarkerResult; inferenceMs: number }> {
    const landmarker = await initFaceLandmarker();
    const startTime = performance.now();
    const result = landmarker.detect(imageElement);
    const inferenceMs = Math.round(performance.now() - startTime);
    return { result, inferenceMs };
}
