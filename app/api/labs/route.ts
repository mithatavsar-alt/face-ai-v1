import { NextResponse } from "next/server";
import { writeFile, readFile, mkdir } from "fs/promises";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const LABS_FILE = path.join(DATA_DIR, "labs.json");

async function readLabs() {
    await mkdir(DATA_DIR, { recursive: true });
    try {
        const data = await readFile(LABS_FILE, "utf-8");
        return JSON.parse(data);
    } catch {
        return {};
    }
}

async function writeLabs(labs: Record<string, unknown[]>) {
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(LABS_FILE, JSON.stringify(labs, null, 2));
}

// GET /api/labs?patientId=xxx
export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const patientId = searchParams.get("patientId");

    const labs = await readLabs();

    if (patientId) {
        return NextResponse.json(labs[patientId] || []);
    }

    return NextResponse.json(labs);
}

// POST /api/labs — body: { patientId, entries: LabEntry[] }
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { patientId, entries } = body;

        if (!patientId || !entries) {
            return NextResponse.json({ error: "patientId ve entries gerekli" }, { status: 400 });
        }

        const labs = await readLabs();
        if (!labs[patientId]) labs[patientId] = [];

        labs[patientId].push({
            entries,
            addedAt: new Date().toISOString(),
        });

        await writeLabs(labs);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Labs save error:", error);
        return NextResponse.json({ error: "Tahlil kaydedilemedi" }, { status: 500 });
    }
}
