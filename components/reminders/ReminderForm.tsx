"use client";

import React, { useState, useEffect, useCallback } from "react";
import type { Reminder } from "@/lib/types";
import { fillTemplate, formatDateTR } from "@/lib/reminder-engine";
import templateData from "@/data/reminder-templates.json";

interface ReminderTemplate {
    id: string;
    type: string;
    typeTR: string;
    name: string;
    daysAfter: number | null;
    message: string;
    whatsappTemplate: boolean;
}

const TEMPLATES: ReminderTemplate[] = templateData.templates;

interface ReminderFormProps {
    onSave: (reminder: Omit<Reminder, "id" | "createdAt">) => void;
    isLoading?: boolean;
}

export default function ReminderForm({ onSave, isLoading }: ReminderFormProps) {
    const [patientName, setPatientName] = useState("");
    const [patientId, setPatientId] = useState("");
    const [selectedTemplate, setSelectedTemplate] = useState("");
    const [scheduledDate, setScheduledDate] = useState("");
    const [scheduledTime, setScheduledTime] = useState("");
    const [message, setMessage] = useState("");
    const [patients, setPatients] = useState<Array<{ id: string; name: string }>>([]);

    const fetchPatients = useCallback(async () => {
        try {
            const res = await fetch("/api/patients");
            const data = await res.json();
            setPatients(data.map((p: { id: string; name: string }) => ({ id: p.id, name: p.name })));
        } catch {
            // ignore
        }
    }, []);

    useEffect(() => {
        fetchPatients();
    }, [fetchPatients]);

    const handleTemplateChange = (templateId: string) => {
        setSelectedTemplate(templateId);
        const tmpl = TEMPLATES.find((t) => t.id === templateId);
        if (tmpl) {
            const vars: Record<string, string> = {
                hasta_adi: patientName || "—",
                islem_tarihi: formatDateTR(new Date().toISOString()),
                islem_adi: "estetik işlem",
                randevu_tarihi: scheduledDate ? formatDateTR(scheduledDate) : "—",
                randevu_saati: scheduledTime || "—",
                tahlil_listesi: "TSH, Vitamin D, Ferritin",
            };
            setMessage(fillTemplate(tmpl.message, vars));

            // Auto-set date if daysAfter
            if (tmpl.daysAfter && !scheduledDate) {
                const d = new Date();
                d.setDate(d.getDate() + tmpl.daysAfter);
                setScheduledDate(d.toISOString().split("T")[0]);
            }
        }
    };

    const handlePatientChange = (id: string) => {
        setPatientId(id);
        const p = patients.find((x) => x.id === id);
        if (p) setPatientName(p.name);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!patientName || !scheduledDate || !message) return;

        const tmpl = TEMPLATES.find((t) => t.id === selectedTemplate);

        onSave({
            patientId: patientId || "manual",
            patientName,
            type: (tmpl?.type as Reminder["type"]) || "custom",
            typeTR: tmpl?.typeTR || "Özel Hatırlatma",
            scheduledDate,
            scheduledTime: scheduledTime || undefined,
            status: "pending",
            message,
            whatsappReady: true,
            notes: "",
        });

        // Reset
        setPatientName("");
        setSelectedTemplate("");
        setScheduledDate("");
        setScheduledTime("");
        setMessage("");
    };

    return (
        <form className="reminder-form" onSubmit={handleSubmit} id="reminder-form">
            <div className="form-grid">
                <div className="form-group">
                    <label className="form-label" htmlFor="reminder-patient">Hasta</label>
                    {patients.length > 0 ? (
                        <select
                            id="reminder-patient"
                            className="form-input"
                            value={patientId}
                            onChange={(e) => handlePatientChange(e.target.value)}
                        >
                            <option value="">Hasta seçin veya yazın</option>
                            {patients.map((p) => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                    ) : (
                        <input
                            id="reminder-patient"
                            className="form-input"
                            value={patientName}
                            onChange={(e) => setPatientName(e.target.value)}
                            placeholder="Hasta adı"
                            required
                        />
                    )}
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="reminder-template">Şablon</label>
                    <select
                        id="reminder-template"
                        className="form-input"
                        value={selectedTemplate}
                        onChange={(e) => handleTemplateChange(e.target.value)}
                    >
                        <option value="">Şablon seçin</option>
                        {TEMPLATES.map((t) => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                    </select>
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="reminder-date">Tarih *</label>
                    <input
                        id="reminder-date"
                        className="form-input"
                        type="date"
                        value={scheduledDate}
                        onChange={(e) => setScheduledDate(e.target.value)}
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="reminder-time">Saat</label>
                    <input
                        id="reminder-time"
                        className="form-input"
                        type="time"
                        value={scheduledTime}
                        onChange={(e) => setScheduledTime(e.target.value)}
                    />
                </div>
            </div>

            <div className="form-group">
                <label className="form-label" htmlFor="reminder-message">Mesaj *</label>
                <textarea
                    id="reminder-message"
                    className="form-input reminder-textarea"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={4}
                    placeholder="Hatırlatma mesajı..."
                    required
                />
            </div>

            <button
                type="submit"
                className="btn btn--primary"
                disabled={isLoading || !patientName || !scheduledDate || !message}
                id="save-reminder-btn"
                style={{ width: "100%", marginTop: "8px" }}
            >
                {isLoading ? "Kaydediliyor..." : "Hatırlatma Oluştur"}
            </button>
        </form>
    );
}
