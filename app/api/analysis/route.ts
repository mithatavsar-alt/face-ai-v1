import { NextResponse } from "next/server";

// Claude API integration — mock mode if no API key
const CLAUDE_API_KEY = process.env.ANTHROPIC_API_KEY;

interface AnalysisInput {
    patientAge: number;
    patientGender: "K" | "E";
    harmonyScore?: number;
    symmetryScore?: number;
    labFlags?: Array<{ testName: string; riskLevel: string; message: string }>;
    mimicFindings?: Array<{ region: string; activityLevel: string; asymmetry: number }>;
}

function generateMockNote(input: AnalysisInput): string {
    const lines: string[] = [];
    lines.push(`## Klinik Değerlendirme Notu`);
    lines.push(`**Hasta:** ${input.patientAge} yaş, ${input.patientGender === "K" ? "Kadın" : "Erkek"}`);
    lines.push(``);

    if (input.harmonyScore !== undefined) {
        lines.push(`### Yüz Analizi`);
        lines.push(`- Estetik Uyum Skoru: **${input.harmonyScore}/100**`);
        if (input.symmetryScore !== undefined) {
            lines.push(`- Simetri Skoru: **${input.symmetryScore}/100**`);
        }
        lines.push(``);
    }

    if (input.mimicFindings && input.mimicFindings.length > 0) {
        lines.push(`### Mimik Analizi Bulguları`);
        for (const f of input.mimicFindings) {
            lines.push(`- **${f.region}**: Aktivite ${f.activityLevel}, Asimetri %${Math.round(f.asymmetry * 100)}`);
        }
        lines.push(``);
    }

    if (input.labFlags && input.labFlags.length > 0) {
        const critical = input.labFlags.filter((f) => f.riskLevel === "red");
        const warning = input.labFlags.filter((f) => f.riskLevel === "yellow");

        if (critical.length > 0) {
            lines.push(`### ⛔ Kritik Bulgular`);
            for (const f of critical) {
                lines.push(`- **${f.testName}**: ${f.message}`);
            }
            lines.push(``);
        }

        if (warning.length > 0) {
            lines.push(`### ⚠ Dikkat Gerektiren`);
            for (const f of warning) {
                lines.push(`- **${f.testName}**: ${f.message}`);
            }
            lines.push(``);
        }
    }

    lines.push(`### Klinik Öneri`);
    lines.push(`Bu değerlendirme klinik karar destek amacıyla oluşturulmuştur. Tedavi planı hekim değerlendirmesiyle belirlenmelidir.`);
    lines.push(``);
    lines.push(`> ⚕️ *Bu not AI destekli otomatik analiz sonucudur. Tıbbi teşhis veya tedavi yerine geçmez.*`);

    return lines.join("\n");
}

export async function POST(request: Request) {
    try {
        const input: AnalysisInput = await request.json();

        // If Claude API key is available, use it
        if (CLAUDE_API_KEY) {
            try {
                const response = await fetch("https://api.anthropic.com/v1/messages", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "x-api-key": CLAUDE_API_KEY,
                        "anthropic-version": "2023-06-01",
                    },
                    body: JSON.stringify({
                        model: "claude-sonnet-4-20250514",
                        max_tokens: 1024,
                        system: `Sen bir medikal estetik klinik karar destek asistanısın. Türkçe yanıt ver. 
Hasta verilerini değerlendirip kısa, profesyonel klinik notlar oluştur. 
Markdown formatında yaz. Tıbbi teşhis veya tedavi önerisi verme, sadece klinik gözlem ve değerlendirme yap.`,
                        messages: [
                            {
                                role: "user",
                                content: `Hasta bilgileri:\n${JSON.stringify(input, null, 2)}\n\nBu verilere dayanarak kısa bir klinik değerlendirme notu oluştur.`,
                            },
                        ],
                    }),
                });

                if (response.ok) {
                    const data = await response.json();
                    const note = data.content?.[0]?.text || generateMockNote(input);
                    return NextResponse.json({ note, source: "claude" });
                }
            } catch (e) {
                console.error("Claude API error:", e);
            }
        }

        // Fallback to mock
        const note = generateMockNote(input);
        return NextResponse.json({ note, source: "mock" });
    } catch (error) {
        console.error("Analysis API error:", error);
        return NextResponse.json({ error: "Analiz oluşturulamadı" }, { status: 500 });
    }
}
