"use client";

import React, { useEffect, useState, useCallback } from "react";
import ReminderForm from "@/components/reminders/ReminderForm";
import ReminderList from "@/components/reminders/ReminderList";
import type { Reminder } from "@/lib/types";

export default function RemindersPage() {
    const [reminders, setReminders] = useState<Reminder[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const fetchReminders = useCallback(async () => {
        try {
            const res = await fetch("/api/reminders");
            const data = await res.json();
            setReminders(data);
        } catch (e) {
            console.error("Reminders fetch error:", e);
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        fetchReminders();
    }, [fetchReminders]);

    const handleSave = async (reminderData: Omit<Reminder, "id" | "createdAt">) => {
        setIsSaving(true);
        try {
            await fetch("/api/reminders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(reminderData),
            });
            setShowForm(false);
            await fetchReminders();
        } catch (e) {
            console.error("Reminder save error:", e);
        }
        setIsSaving(false);
    };

    const handleStatusChange = async (id: string, status: Reminder["status"]) => {
        try {
            await fetch("/api/reminders", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id,
                    status,
                    ...(status === "sent" ? { sentAt: new Date().toISOString() } : {}),
                }),
            });
            await fetchReminders();
        } catch (e) {
            console.error("Status update error:", e);
        }
    };

    return (
        <main className="page-content">
            <div className="page-header">
                <div className="card__title-row">
                    <div>
                        <h1 className="page-title">Hatırlatmalar</h1>
                        <p className="page-subtitle">Kontrol randevuları ve WhatsApp hatırlatma mesajları</p>
                    </div>
                    <button
                        className="btn btn--primary"
                        onClick={() => setShowForm(!showForm)}
                        id="new-reminder-btn"
                    >
                        {showForm ? "İptal" : "+ Yeni Hatırlatma"}
                    </button>
                </div>
            </div>

            {showForm && (
                <div className="card">
                    <h2 className="card__title">Yeni Hatırlatma</h2>
                    <ReminderForm onSave={handleSave} isLoading={isSaving} />
                </div>
            )}

            {isLoading ? (
                <div className="card">
                    <div className="results-panel__loading">
                        <div className="spinner" />
                        <p>Hatırlatmalar yükleniyor...</p>
                    </div>
                </div>
            ) : (
                <div className="card">
                    <ReminderList reminders={reminders} onStatusChange={handleStatusChange} />
                </div>
            )}
        </main>
    );
}
