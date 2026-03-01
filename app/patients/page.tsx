"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import PatientInfoForm from "@/components/clinical/PatientInfoForm";
import type { PatientProfile } from "@/lib/types";

export default function PatientsPage() {
    const [patients, setPatients] = useState<PatientProfile[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const fetchPatients = useCallback(async () => {
        try {
            const res = await fetch("/api/patients");
            const data = await res.json();
            setPatients(data);
        } catch (e) {
            console.error("Patients fetch error:", e);
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        fetchPatients();
    }, [fetchPatients]);

    const handleSave = async (patientData: Omit<PatientProfile, "id" | "createdAt" | "updatedAt">) => {
        setIsSaving(true);
        try {
            await fetch("/api/patients", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(patientData),
            });
            setShowForm(false);
            await fetchPatients();
        } catch (e) {
            console.error("Patient save error:", e);
        }
        setIsSaving(false);
    };

    return (
        <main className="page-content">
            <div className="page-header">
                <div className="card__title-row">
                    <div>
                        <h1 className="page-title">Hastalar</h1>
                        <p className="page-subtitle">Hasta kayıtları ve klinik geçmiş</p>
                    </div>
                    <button
                        className="btn btn--primary"
                        onClick={() => setShowForm(!showForm)}
                        id="new-patient-btn"
                    >
                        {showForm ? "İptal" : "+ Yeni Hasta"}
                    </button>
                </div>
            </div>

            {showForm && (
                <div className="card">
                    <h2 className="card__title">Yeni Hasta Kaydı</h2>
                    <PatientInfoForm onSave={handleSave} isLoading={isSaving} />
                </div>
            )}

            {isLoading ? (
                <div className="card">
                    <div className="results-panel__loading">
                        <div className="spinner" />
                        <p>Hastalar yükleniyor...</p>
                    </div>
                </div>
            ) : patients.length === 0 ? (
                <div className="card">
                    <p className="results-panel__placeholder" style={{ textAlign: "center", padding: "40px 0", color: "var(--text-dim)" }}>
                        Henüz hasta kaydı bulunmuyor
                    </p>
                </div>
            ) : (
                <div className="patients-grid">
                    {patients.map((patient) => (
                        <Link
                            key={patient.id}
                            href={`/patients/${patient.id}`}
                            className="card patient-card"
                            id={`patient-${patient.id}`}
                        >
                            <div className="patient-card__avatar">
                                {patient.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="patient-card__info">
                                <span className="patient-card__name">{patient.name}</span>
                                <span className="patient-card__meta">
                                    {patient.age} yaş • {patient.gender === "K" ? "Kadın" : "Erkek"}
                                    {patient.skinType ? ` • Tip ${patient.skinType}` : ""}
                                </span>
                            </div>
                            <span className="patient-card__date">
                                {new Date(patient.createdAt).toLocaleDateString("tr-TR")}
                            </span>
                        </Link>
                    ))}
                </div>
            )}
        </main>
    );
}
