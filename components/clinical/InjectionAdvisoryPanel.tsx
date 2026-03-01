"use client";

import React, { useState, useMemo } from "react";
import {
    generateInjectionAdvisory,
    type InjectionInput,
    type InjectionAdvisory,
    type FacialRegion,
} from "@/lib/injection-advisory";

const REGIONS: { value: FacialRegion; label: string }[] = [
    { value: "forehead", label: "Alın" },
    { value: "glabella", label: "Glabella (Kaş Arası)" },
    { value: "periorbital", label: "Göz Çevresi" },
    { value: "temple", label: "Şakak" },
    { value: "midface", label: "Orta Yüz" },
    { value: "nasolabial", label: "Nasolabial Oluk" },
    { value: "perioral", label: "Dudak Çevresi" },
    { value: "jawline", label: "Çene Hattı" },
    { value: "chin", label: "Çene Ucu" },
    { value: "neck", label: "Boyun" },
];

const DEFAULT_INPUT: InjectionInput = {
    region: "forehead",
    severity: "moderate",
    muscleStrength: "moderate",
    volumeLoss: "moderate",
    asymmetry: "none",
    gender: "female",
    age: 35,
    previousTreatment: "",
};

interface InjectionAdvisoryPanelProps {
    initialInput?: InjectionInput;
}

export default function InjectionAdvisoryPanel({ initialInput }: InjectionAdvisoryPanelProps) {
    // Track initialInput identity to detect auto-fill changes
    const inputKey = useMemo(() => initialInput ? JSON.stringify(initialInput) : "", [initialInput]);
    const resolvedInitial = initialInput ?? DEFAULT_INPUT;

    const [input, setInput] = useState<InjectionInput>(resolvedInitial);
    const [advisory, setAdvisory] = useState<InjectionAdvisory | null>(null);
    const [autoFillApplied, setAutoFillApplied] = useState(!!initialInput);
    const [lastKey, setLastKey] = useState(inputKey);

    // Sync initialInput changes without useEffect
    if (inputKey !== lastKey) {
        setLastKey(inputKey);
        if (initialInput) {
            setInput(initialInput);
            setAutoFillApplied(true);
            setAdvisory(null);
        }
    }

    const handleGenerate = () => {
        const result = generateInjectionAdvisory(input);
        setAdvisory(result);
    };

    const confidenceColor = advisory
        ? advisory.confidenceScore.level === "high"
            ? "var(--success)"
            : advisory.confidenceScore.level === "moderate"
                ? "var(--warning)"
                : "var(--error)"
        : "var(--text-dim)";

    return (
        <div className="advisory-panel" id="injection-advisory">
            {/* ─── Input Form ─── */}
            <div className="card">
                <h2 className="card__title">Enjeksiyon Danışmanlık Parametreleri</h2>
                <p className="card__subtitle">Dr. Müjde — Klinik Karar Destek</p>

                {autoFillApplied && (
                    <div className="advisory-autofill-banner" id="autofill-banner">
                        <span>🤖 AI parametre önerisi uygulandı — değerleri inceleyip düzenleyebilirsiniz</span>
                        <button
                            className="btn btn--secondary btn--xs"
                            onClick={() => setAutoFillApplied(false)}
                        >
                            Kapat
                        </button>
                    </div>
                )}

                <div className="advisory-form">
                    <div className="form-grid">
                        <div className="form-group">
                            <label className="form-label" htmlFor="adv-region">Bölge *</label>
                            <select
                                id="adv-region"
                                className="form-input"
                                value={input.region}
                                onChange={(e) => setInput({ ...input, region: e.target.value as FacialRegion })}
                            >
                                {REGIONS.map((r) => (
                                    <option key={r.value} value={r.value}>{r.label}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="adv-severity">Şiddet</label>
                            <select
                                id="adv-severity"
                                className="form-input"
                                value={input.severity}
                                onChange={(e) => setInput({ ...input, severity: e.target.value as InjectionInput["severity"] })}
                            >
                                <option value="mild">Hafif</option>
                                <option value="moderate">Orta</option>
                                <option value="severe">Şiddetli</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="adv-muscle">Kas Gücü</label>
                            <select
                                id="adv-muscle"
                                className="form-input"
                                value={input.muscleStrength}
                                onChange={(e) => setInput({ ...input, muscleStrength: e.target.value as InjectionInput["muscleStrength"] })}
                            >
                                <option value="weak">Zayıf</option>
                                <option value="moderate">Orta</option>
                                <option value="strong">Güçlü</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="adv-volume">Hacim Kaybı</label>
                            <select
                                id="adv-volume"
                                className="form-input"
                                value={input.volumeLoss}
                                onChange={(e) => setInput({ ...input, volumeLoss: e.target.value as InjectionInput["volumeLoss"] })}
                            >
                                <option value="low">Düşük</option>
                                <option value="moderate">Orta</option>
                                <option value="high">Yüksek</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="adv-asymmetry">Asimetri</label>
                            <select
                                id="adv-asymmetry"
                                className="form-input"
                                value={input.asymmetry}
                                onChange={(e) => setInput({ ...input, asymmetry: e.target.value as InjectionInput["asymmetry"] })}
                            >
                                <option value="none">Yok</option>
                                <option value="mild">Hafif</option>
                                <option value="moderate">Orta</option>
                                <option value="significant">Belirgin</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="adv-gender">Cinsiyet</label>
                            <select
                                id="adv-gender"
                                className="form-input"
                                value={input.gender}
                                onChange={(e) => setInput({ ...input, gender: e.target.value as "female" | "male" })}
                            >
                                <option value="female">Kadın</option>
                                <option value="male">Erkek</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="adv-age">Yaş *</label>
                            <input
                                id="adv-age"
                                className="form-input"
                                type="number"
                                min={18}
                                max={90}
                                value={input.age}
                                onChange={(e) => setInput({ ...input, age: Number(e.target.value) })}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="adv-prev">Önceki Tedavi</label>
                            <input
                                id="adv-prev"
                                className="form-input"
                                value={input.previousTreatment || ""}
                                onChange={(e) => setInput({ ...input, previousTreatment: e.target.value })}
                                placeholder="Opsiyonel: önceki işlemler..."
                            />
                        </div>
                    </div>

                    <button
                        className="btn btn--primary"
                        onClick={handleGenerate}
                        id="generate-advisory-btn"
                    >
                        🔬 Klinik Danışmanlık Oluştur
                    </button>
                </div>
            </div>

            {/* ─── Advisory Output ─── */}
            {advisory && (
                <div className="advisory-output">
                    {/* 1. Regional Assessment */}
                    <div className="card advisory-section">
                        <h3 className="advisory-section__title">1️⃣ Bölgesel Klinik Değerlendirme</h3>
                        <div className="advisory-section__items">
                            <AdvisoryItem label="Anatomik Yorum" value={advisory.regionalAssessment.anatomicalInterpretation} />
                            <AdvisoryItem label="Kas Dominansı" value={advisory.regionalAssessment.muscleDominance} />
                            <AdvisoryItem label="Hacim Yetersizliği" value={advisory.regionalAssessment.volumeDeficiency} />
                            <AdvisoryItem label="Deri Elastikiyeti" value={advisory.regionalAssessment.skinElasticity} />
                            <AdvisoryItem label="Cinsiyete Özel Yapı" value={advisory.regionalAssessment.genderStructural} />
                            <AdvisoryItem label="Asimetri Analizi" value={advisory.regionalAssessment.asymmetryAnalysis} />
                            {advisory.regionalAssessment.rightLeftSeparate && (
                                <div className="advisory-rl">
                                    <AdvisoryItem label="→ Sağ" value={advisory.regionalAssessment.rightLeftSeparate.right} />
                                    <AdvisoryItem label="→ Sol" value={advisory.regionalAssessment.rightLeftSeparate.left} />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* 2. Conservative Plan */}
                    <div className="card advisory-section">
                        <h3 className="advisory-section__title">2️⃣ Konservatif Başlangıç Planı</h3>
                        <div className="advisory-badge">{advisory.conservativePlan.categoryTR}</div>

                        {advisory.conservativePlan.botoxRange && (
                            <div className="advisory-dose-table">
                                <h4 className="advisory-dose-table__title">Botulinum Toksin Referans Aralığı</h4>
                                <div className="advisory-dose-grid">
                                    <div className="advisory-dose"><span className="advisory-dose__label">Hafif</span><span className="advisory-dose__value">{advisory.conservativePlan.botoxRange.mild}</span></div>
                                    <div className="advisory-dose"><span className="advisory-dose__label">Orta</span><span className="advisory-dose__value">{advisory.conservativePlan.botoxRange.moderate}</span></div>
                                    <div className="advisory-dose"><span className="advisory-dose__label">Güçlü</span><span className="advisory-dose__value">{advisory.conservativePlan.botoxRange.strong}</span></div>
                                </div>
                                <p className="advisory-note">{advisory.conservativePlan.botoxRange.adjustment}</p>
                            </div>
                        )}

                        {advisory.conservativePlan.fillerRange && (
                            <div className="advisory-dose-table">
                                <h4 className="advisory-dose-table__title">HA Dolgu Referans Aralığı</h4>
                                <div className="advisory-dose-grid">
                                    <div className="advisory-dose"><span className="advisory-dose__label">Hafif</span><span className="advisory-dose__value">{advisory.conservativePlan.fillerRange.mild}</span></div>
                                    <div className="advisory-dose"><span className="advisory-dose__label">Orta</span><span className="advisory-dose__value">{advisory.conservativePlan.fillerRange.moderate}</span></div>
                                    <div className="advisory-dose"><span className="advisory-dose__label">Şiddetli</span><span className="advisory-dose__value">{advisory.conservativePlan.fillerRange.severe}</span></div>
                                </div>
                                <p className="advisory-note">{advisory.conservativePlan.fillerRange.adjustment}</p>
                            </div>
                        )}

                        {advisory.conservativePlan.asymmetryNote && (
                            <p className="advisory-warning">⚠ {advisory.conservativePlan.asymmetryNote}</p>
                        )}
                        <p className="advisory-final-note">📝 {advisory.conservativePlan.finalNote}</p>
                    </div>

                    {/* 3. Alternative Plan */}
                    <div className="card advisory-section">
                        <h3 className="advisory-section__title">3️⃣ Alternatif Optimizasyon Planı</h3>
                        <ul className="advisory-list">
                            {advisory.alternativePlan.map((item, i) => (
                                <li key={i} className="advisory-list__item">{item}</li>
                            ))}
                        </ul>
                    </div>

                    {/* 4 & 5. Age + Gender Modulation */}
                    <div className="advisory-mod-row">
                        <div className="card advisory-section advisory-section--half">
                            <h3 className="advisory-section__title">4️⃣ Yaş Modülasyonu</h3>
                            <p className="advisory-mod-text">{advisory.ageModulation}</p>
                        </div>
                        <div className="card advisory-section advisory-section--half">
                            <h3 className="advisory-section__title">5️⃣ Cinsiyet Modülasyonu</h3>
                            <p className="advisory-mod-text">{advisory.genderModulation}</p>
                        </div>
                    </div>

                    {/* 6. Risk */}
                    <div className="card advisory-section advisory-section--risk">
                        <h3 className="advisory-section__title">6️⃣ Risk ve Güvenlik</h3>
                        <ul className="advisory-list advisory-list--risk">
                            {advisory.riskConsiderations.map((risk, i) => (
                                <li key={i} className="advisory-list__item advisory-list__item--risk">⚠ {risk}</li>
                            ))}
                        </ul>
                    </div>

                    {/* 7. Confidence */}
                    <div className="card advisory-section">
                        <h3 className="advisory-section__title">7️⃣ Güven Skoru</h3>
                        <div className="advisory-confidence">
                            <span className="advisory-confidence__level" style={{ color: confidenceColor }}>
                                {advisory.confidenceScore.levelTR}
                            </span>
                            <ul className="advisory-confidence__factors">
                                {advisory.confidenceScore.factors.map((f, i) => (
                                    <li key={i}>{f}</li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* 8. Disclaimer */}
                    <div className="card advisory-section advisory-section--disclaimer">
                        <h3 className="advisory-section__title">8️⃣ Zorunlu Klinik Bildirim</h3>
                        <p className="advisory-disclaimer">{advisory.disclaimer}</p>
                    </div>
                </div>
            )}
        </div>
    );
}

function AdvisoryItem({ label, value }: { label: string; value: string }) {
    return (
        <div className="advisory-item">
            <span className="advisory-item__label">{label}</span>
            <span className="advisory-item__value">{value}</span>
        </div>
    );
}
