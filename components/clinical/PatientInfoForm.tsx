"use client";

import React, { useState } from "react";
import type { PatientProfile } from "@/lib/types";

interface PatientInfoFormProps {
    onSave: (patient: Omit<PatientProfile, "id" | "createdAt" | "updatedAt">) => void;
    initialData?: Partial<PatientProfile>;
    isLoading?: boolean;
}

export default function PatientInfoForm({ onSave, initialData, isLoading }: PatientInfoFormProps) {
    const [name, setName] = useState(initialData?.name || "");
    const [age, setAge] = useState(initialData?.age?.toString() || "");
    const [gender, setGender] = useState<"K" | "E">(initialData?.gender || "K");
    const [skinType, setSkinType] = useState(initialData?.skinType || "");
    const [allergies, setAllergies] = useState(initialData?.medicalHistory?.allergies?.join(", ") || "");
    const [medications, setMedications] = useState(initialData?.medicalHistory?.medications?.join(", ") || "");
    const [conditions, setConditions] = useState(initialData?.medicalHistory?.conditions?.join(", ") || "");
    const [previousProcedures, setPreviousProcedures] = useState(
        initialData?.medicalHistory?.previousProcedures?.join(", ") || ""
    );

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !age.trim()) return;

        const splitAndTrim = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

        onSave({
            name: name.trim(),
            age: parseInt(age, 10),
            gender,
            skinType: skinType as PatientProfile["skinType"],
            medicalHistory: {
                allergies: splitAndTrim(allergies),
                medications: splitAndTrim(medications),
                conditions: splitAndTrim(conditions),
                previousProcedures: splitAndTrim(previousProcedures),
            },
        });
    };

    return (
        <form className="patient-form" onSubmit={handleSubmit} id="patient-info-form">
            <div className="form-grid">
                <div className="form-group">
                    <label className="form-label" htmlFor="patient-name">Ad Soyad *</label>
                    <input
                        id="patient-name"
                        className="form-input"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        placeholder="Hasta adı soyadı"
                    />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="patient-age">Yaş *</label>
                    <input
                        id="patient-age"
                        className="form-input"
                        type="number"
                        min="18"
                        max="99"
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        required
                        placeholder="Yaş"
                    />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="patient-gender">Cinsiyet *</label>
                    <select
                        id="patient-gender"
                        className="form-input"
                        value={gender}
                        onChange={(e) => setGender(e.target.value as "K" | "E")}
                    >
                        <option value="K">Kadın</option>
                        <option value="E">Erkek</option>
                    </select>
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="patient-skin">Cilt Tipi</label>
                    <select
                        id="patient-skin"
                        className="form-input"
                        value={skinType}
                        onChange={(e) => setSkinType(e.target.value)}
                    >
                        <option value="">Seçiniz</option>
                        <option value="I">Tip I — Çok Açık</option>
                        <option value="II">Tip II — Açık</option>
                        <option value="III">Tip III — Orta</option>
                        <option value="IV">Tip IV — Koyu</option>
                        <option value="V">Tip V — Çok Koyu</option>
                        <option value="VI">Tip VI — Siyah</option>
                    </select>
                </div>
            </div>

            <div className="form-section">
                <h3 className="form-section__title">Tıbbi Geçmiş</h3>

                <div className="form-group">
                    <label className="form-label" htmlFor="patient-allergies">Alerjiler</label>
                    <input
                        id="patient-allergies"
                        className="form-input"
                        value={allergies}
                        onChange={(e) => setAllergies(e.target.value)}
                        placeholder="Virgülle ayırın: Lateks, Lidokain..."
                    />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="patient-meds">Kullanılan İlaçlar</label>
                    <input
                        id="patient-meds"
                        className="form-input"
                        value={medications}
                        onChange={(e) => setMedications(e.target.value)}
                        placeholder="Virgülle ayırın: Aspirin, Coumadin..."
                    />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="patient-conditions">Mevcut Hastalıklar</label>
                    <input
                        id="patient-conditions"
                        className="form-input"
                        value={conditions}
                        onChange={(e) => setConditions(e.target.value)}
                        placeholder="Virgülle ayırın: Diyabet, Hipotiroidi..."
                    />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="patient-procedures">Önceki İşlemler</label>
                    <input
                        id="patient-procedures"
                        className="form-input"
                        value={previousProcedures}
                        onChange={(e) => setPreviousProcedures(e.target.value)}
                        placeholder="Virgülle ayırın: Botoks, Dolgu..."
                    />
                </div>
            </div>

            <button
                type="submit"
                className="btn btn--primary"
                disabled={isLoading || !name.trim() || !age.trim()}
                id="save-patient-btn"
                style={{ width: "100%", marginTop: "16px" }}
            >
                {isLoading ? "Kaydediliyor..." : "Hasta Kaydet"}
            </button>
        </form>
    );
}
