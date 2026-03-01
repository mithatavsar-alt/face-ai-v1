"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import LabResultsPanel from "@/components/clinical/LabResultsPanel";
import ClinicalDecisionNotes from "@/components/clinical/ClinicalDecisionNotes";
import Disclaimer from "@/components/shared/Disclaimer";
import type { PatientProfile, LabRiskResult } from "@/lib/types";

export default function PatientDetailPage() {
    const params = useParams();
    const patientId = params.id as string;
    const [patient, setPatient] = useState<PatientProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [labRisk, setLabRisk] = useState<LabRiskResult | null>(null);

    const fetchPatient = useCallback(async () => {
        try {
            const res = await fetch("/api/patients");
            const patients = await res.json();
            const found = patients.find((p: PatientProfile) => p.id === patientId);
            setPatient(found || null);
        } catch (e) {
            console.error("Patient fetch error:", e);
        }
        setIsLoading(false);
    }, [patientId]);

    useEffect(() => {
        fetchPatient();
    }, [fetchPatient]);

    if (isLoading) {
        return (
            <main className="page-content">
                <div className="card">
                    <div className="results-panel__loading">
                        <div className="spinner" />
                        <p>Hasta yükleniyor...</p>
                    </div>
                </div>
            </main>
        );
    }

    if (!patient) {
        return (
            <main className="page-content">
                <div className="card">
                    <p style={{ textAlign: "center", padding: "40px 0", color: "var(--text-dim)" }}>
                        Hasta bulunamadı
                    </p>
                </div>
            </main>
        );
    }

    return (
        <main className="page-content">
            <div className="page-header">
                <h1 className="page-title">{patient.name}</h1>
                <p className="page-subtitle">
                    {patient.age} yaş • {patient.gender === "K" ? "Kadın" : "Erkek"}
                    {patient.skinType ? ` • Fitzpatrick Tip ${patient.skinType}` : ""}
                </p>
            </div>

            <div className="patient-detail-layout">
                {/* Left: Patient Info + Labs */}
                <div className="patient-detail-left">
                    {/* Medical History Card */}
                    <div className="card">
                        <h2 className="card__title">Tıbbi Geçmiş</h2>
                        <div className="med-history">
                            <div className="med-history__row">
                                <span className="med-history__label">Alerjiler</span>
                                <span className="med-history__value">
                                    {patient.medicalHistory.allergies.length > 0
                                        ? patient.medicalHistory.allergies.join(", ")
                                        : "—"}
                                </span>
                            </div>
                            <div className="med-history__row">
                                <span className="med-history__label">İlaçlar</span>
                                <span className="med-history__value">
                                    {patient.medicalHistory.medications.length > 0
                                        ? patient.medicalHistory.medications.join(", ")
                                        : "—"}
                                </span>
                            </div>
                            <div className="med-history__row">
                                <span className="med-history__label">Hastalıklar</span>
                                <span className="med-history__value">
                                    {patient.medicalHistory.conditions.length > 0
                                        ? patient.medicalHistory.conditions.join(", ")
                                        : "—"}
                                </span>
                            </div>
                            <div className="med-history__row">
                                <span className="med-history__label">Önceki İşlemler</span>
                                <span className="med-history__value">
                                    {patient.medicalHistory.previousProcedures.length > 0
                                        ? patient.medicalHistory.previousProcedures.join(", ")
                                        : "—"}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Lab Results */}
                    <LabResultsPanel
                        patientId={patientId}
                        onLabsEvaluated={(result) => setLabRisk(result)}
                    />
                </div>

                {/* Right: Clinical Notes */}
                <div className="patient-detail-right">
                    <ClinicalDecisionNotes
                        patientAge={patient.age}
                        patientGender={patient.gender}
                        labFlags={labRisk?.flags.map((f) => ({
                            testName: f.testName,
                            riskLevel: f.riskLevel,
                            message: f.message,
                        }))}
                    />
                    <Disclaimer />
                </div>
            </div>
        </main>
    );
}
