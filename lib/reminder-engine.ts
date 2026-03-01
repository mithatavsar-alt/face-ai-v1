// ═══════════════════════════════════════════
// Reminder Engine
// ═══════════════════════════════════════════

import type { Reminder } from "./types";

export function createReminder(
    patientId: string,
    patientName: string,
    type: Reminder["type"],
    scheduledDate: string,
    message: string,
    scheduledTime?: string
): Omit<Reminder, "id"> {
    const typeLabels: Record<string, string> = {
        follow_up: "Kontrol Randevusu",
        lab_recheck: "Tahlil Yenileme",
        next_session: "Sonraki Seans",
        custom: "Özel Hatırlatma",
    };

    return {
        patientId,
        patientName,
        type,
        typeTR: typeLabels[type] || "Hatırlatma",
        scheduledDate,
        scheduledTime,
        status: "pending",
        message,
        whatsappReady: true,
        createdAt: new Date().toISOString(),
        notes: "",
    };
}

export function fillTemplate(
    template: string,
    vars: Record<string, string>
): string {
    let result = template;
    for (const [key, value] of Object.entries(vars)) {
        result = result.replace(new RegExp(`\\{\\{${key}\\}\\}`, "g"), value);
    }
    return result;
}

export function getUpcomingReminders(
    reminders: Reminder[],
    daysAhead: number = 7
): Reminder[] {
    const now = new Date();
    const cutoff = new Date(now.getTime() + daysAhead * 24 * 60 * 60 * 1000);

    return reminders
        .filter((r) => {
            if (r.status !== "pending") return false;
            const scheduled = new Date(r.scheduledDate);
            return scheduled >= now && scheduled <= cutoff;
        })
        .sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime());
}

export function getOverdueReminders(reminders: Reminder[]): Reminder[] {
    const now = new Date();
    return reminders
        .filter((r) => r.status === "pending" && new Date(r.scheduledDate) < now)
        .sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime());
}

export function formatDateTR(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString("tr-TR", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
}

export function formatTimeTR(timeStr: string): string {
    return timeStr;
}

export function daysUntil(dateStr: string): number {
    const now = new Date();
    const target = new Date(dateStr);
    return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}
