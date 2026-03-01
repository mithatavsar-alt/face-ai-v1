"use client";

import React from "react";
import type { Reminder } from "@/lib/types";
import { daysUntil, formatDateTR } from "@/lib/reminder-engine";
import WhatsAppMessage from "./WhatsAppMessage";

interface ReminderListProps {
    reminders: Reminder[];
    onStatusChange?: (id: string, status: Reminder["status"]) => void;
}

const STATUS_CONFIG = {
    pending: { label: "Bekliyor", icon: "⏳", className: "reminder-status--pending" },
    sent: { label: "Gönderildi", icon: "✓", className: "reminder-status--sent" },
    completed: { label: "Tamamlandı", icon: "✅", className: "reminder-status--completed" },
    cancelled: { label: "İptal", icon: "✕", className: "reminder-status--cancelled" },
};

export default function ReminderList({ reminders, onStatusChange }: ReminderListProps) {
    if (reminders.length === 0) {
        return (
            <div className="reminder-empty">
                <p>Henüz hatırlatma bulunmuyor</p>
            </div>
        );
    }

    // Group by status
    const pending = reminders.filter((r) => r.status === "pending");
    const others = reminders.filter((r) => r.status !== "pending");

    return (
        <div className="reminder-list" id="reminder-list">
            {pending.length > 0 && (
                <div className="reminder-group">
                    <h3 className="card__subtitle">Bekleyen ({pending.length})</h3>
                    {pending.map((reminder) => (
                        <ReminderCard
                            key={reminder.id}
                            reminder={reminder}
                            onStatusChange={onStatusChange}
                        />
                    ))}
                </div>
            )}

            {others.length > 0 && (
                <div className="reminder-group">
                    <h3 className="card__subtitle">Geçmiş ({others.length})</h3>
                    {others.map((reminder) => (
                        <ReminderCard
                            key={reminder.id}
                            reminder={reminder}
                            onStatusChange={onStatusChange}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

function ReminderCard({
    reminder,
    onStatusChange,
}: {
    reminder: Reminder;
    onStatusChange?: (id: string, status: Reminder["status"]) => void;
}) {
    const [showWhatsApp, setShowWhatsApp] = React.useState(false);
    const status = STATUS_CONFIG[reminder.status];
    const days = daysUntil(reminder.scheduledDate);
    const isOverdue = days < 0 && reminder.status === "pending";

    return (
        <div className={`reminder-card ${isOverdue ? "reminder-card--overdue" : ""}`}>
            <div className="reminder-card__header">
                <div className="reminder-card__type">
                    <span className="reminder-card__type-icon">{status.icon}</span>
                    <span className="reminder-card__type-label">{reminder.typeTR}</span>
                </div>
                <span className={`reminder-card__status ${status.className}`}>
                    {status.label}
                </span>
            </div>

            <div className="reminder-card__patient">{reminder.patientName}</div>

            <div className="reminder-card__date">
                📅 {formatDateTR(reminder.scheduledDate)}
                {reminder.scheduledTime && ` • ${reminder.scheduledTime}`}
                {reminder.status === "pending" && (
                    <span className={`reminder-card__countdown ${isOverdue ? "reminder-card__countdown--overdue" : ""}`}>
                        {isOverdue ? `${Math.abs(days)} gün gecikmiş` : days === 0 ? "Bugün" : `${days} gün sonra`}
                    </span>
                )}
            </div>

            <p className="reminder-card__message">{reminder.message}</p>

            <div className="reminder-card__actions">
                {reminder.status === "pending" && (
                    <>
                        <button
                            className="btn btn--sm btn--secondary"
                            onClick={() => setShowWhatsApp(!showWhatsApp)}
                        >
                            📱 WhatsApp
                        </button>
                        <button
                            className="btn btn--sm btn--secondary"
                            onClick={() => onStatusChange?.(reminder.id, "sent")}
                        >
                            ✓ Gönderildi
                        </button>
                        <button
                            className="btn btn--sm btn--secondary"
                            onClick={() => onStatusChange?.(reminder.id, "completed")}
                        >
                            ✅ Tamamla
                        </button>
                        <button
                            className="btn btn--sm btn--secondary"
                            onClick={() => onStatusChange?.(reminder.id, "cancelled")}
                        >
                            ✕ İptal
                        </button>
                    </>
                )}
            </div>

            {showWhatsApp && (
                <WhatsAppMessage
                    patientName={reminder.patientName}
                    message={reminder.message}
                />
            )}
        </div>
    );
}
