import { NextResponse } from "next/server";
import { writeFile, readFile, mkdir } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const DATA_DIR = path.join(process.cwd(), "data");
const REMINDERS_FILE = path.join(DATA_DIR, "reminders.json");

async function readReminders() {
    await mkdir(DATA_DIR, { recursive: true });
    try {
        const data = await readFile(REMINDERS_FILE, "utf-8");
        return JSON.parse(data);
    } catch {
        return [];
    }
}

async function writeReminders(reminders: unknown[]) {
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(REMINDERS_FILE, JSON.stringify(reminders, null, 2));
}

export async function GET() {
    const reminders = await readReminders();
    return NextResponse.json(reminders);
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const reminders = await readReminders();

        const newReminder = {
            id: uuidv4(),
            ...body,
            createdAt: new Date().toISOString(),
        };

        reminders.push(newReminder);
        await writeReminders(reminders);

        return NextResponse.json(newReminder, { status: 201 });
    } catch (error) {
        console.error("Reminder create error:", error);
        return NextResponse.json({ error: "Hatırlatma oluşturulamadı" }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    try {
        const body = await request.json();
        const { id, ...updates } = body;
        const reminders = await readReminders();

        const index = reminders.findIndex((r: { id: string }) => r.id === id);
        if (index === -1) {
            return NextResponse.json({ error: "Hatırlatma bulunamadı" }, { status: 404 });
        }

        reminders[index] = { ...reminders[index], ...updates };
        await writeReminders(reminders);

        return NextResponse.json(reminders[index]);
    } catch (error) {
        console.error("Reminder update error:", error);
        return NextResponse.json({ error: "Hatırlatma güncellenemedi" }, { status: 500 });
    }
}
