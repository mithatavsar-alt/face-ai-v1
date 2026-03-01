import { NextResponse } from "next/server";
import { writeFile, readFile, mkdir } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const DATA_DIR = path.join(process.cwd(), "data");
const PATIENTS_FILE = path.join(DATA_DIR, "patients.json");

async function readPatients() {
    await mkdir(DATA_DIR, { recursive: true });
    try {
        const data = await readFile(PATIENTS_FILE, "utf-8");
        return JSON.parse(data);
    } catch {
        return [];
    }
}

async function writePatients(patients: unknown[]) {
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(PATIENTS_FILE, JSON.stringify(patients, null, 2));
}

export async function GET() {
    const patients = await readPatients();
    return NextResponse.json(patients);
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const patients = await readPatients();

        const newPatient = {
            id: uuidv4(),
            ...body,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        patients.push(newPatient);
        await writePatients(patients);

        return NextResponse.json(newPatient, { status: 201 });
    } catch (error) {
        console.error("Patient create error:", error);
        return NextResponse.json({ error: "Hasta oluşturulamadı" }, { status: 500 });
    }
}
