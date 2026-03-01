import FaceLandmarkDemo from "@/components/face/FaceLandmarkDemo";

export const metadata = {
    title: "Yüz Analizi | Antigravity Face AI",
    description: "AI destekli yüz landmark analizi ve bölgesel değerlendirme",
};

export default function AnalysisPage() {
    return (
        <main className="page-content">
            <div className="page-header">
                <h1 className="page-title">Yüz Analizi</h1>
                <p className="page-subtitle">
                    468 nokta landmark tespiti ve bölgesel overlay
                </p>
            </div>
            <FaceLandmarkDemo />
        </main>
    );
}
