import { NextResponse } from "next/server";
import { writeFile, readFile, mkdir } from "fs/promises";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const METRICS_FILE = path.join(DATA_DIR, "metrics.json");

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Ensure data directory exists
        await mkdir(DATA_DIR, { recursive: true });

        // Read existing metrics
        let metrics: unknown[] = [];
        try {
            const data = await readFile(METRICS_FILE, "utf-8");
            metrics = JSON.parse(data);
        } catch {
            // File doesn't exist yet
        }

        // Add new metric
        metrics.push({
            ...body,
            serverTimestamp: new Date().toISOString(),
        });

        // Write back
        await writeFile(METRICS_FILE, JSON.stringify(metrics, null, 2));

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Metrics API error:", error);
        return NextResponse.json(
            { error: "Failed to save metrics" },
            { status: 500 }
        );
    }
}

export async function GET() {
    try {
        const data = await readFile(METRICS_FILE, "utf-8");
        const metrics = JSON.parse(data);
        return NextResponse.json(metrics);
    } catch {
        return NextResponse.json([]);
    }
}
