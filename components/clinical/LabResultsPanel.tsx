"use client";

import React, { useState } from "react";
import type { LabEntry } from "@/lib/types";
import { evaluateAllLabs, getAllLabCodes } from "@/lib/lab-risk-engine";
import RiskFlagBanner from "./RiskFlagBanner";

interface LabResultsPanelProps {
    patientId?: string;
    onLabsEvaluated?: (flags: ReturnType<typeof evaluateAllLabs>) => void;
}

export default function LabResultsPanel({ patientId, onLabsEvaluated }: LabResultsPanelProps) {
    const [entries, setEntries] = useState<LabEntry[]>([]);
    const [selectedTest, setSelectedTest] = useState("");
    const [testValue, setTestValue] = useState("");
    const [testDate, setTestDate] = useState(new Date().toISOString().split("T")[0]);
    const [riskResult, setRiskResult] = useState<ReturnType<typeof evaluateAllLabs> | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const labCodes = getAllLabCodes();
    const categories = [...new Set(labCodes.map((l) => l.category))];

    const addEntry = () => {
        if (!selectedTest || !testValue) return;

        const newEntry: LabEntry = {
            testCode: selectedTest,
            value: parseFloat(testValue),
            date: testDate,
        };

        const updated = [...entries, newEntry];
        setEntries(updated);
        setSelectedTest("");
        setTestValue("");
    };

    const removeEntry = (index: number) => {
        setEntries(entries.filter((_, i) => i !== index));
    };

    const evaluate = async () => {
        if (entries.length === 0) return;

        const result = evaluateAllLabs(entries);
        setRiskResult(result);
        onLabsEvaluated?.(result);

        // Save to API if patient exists
        if (patientId) {
            setIsSaving(true);
            try {
                await fetch("/api/labs", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ patientId, entries }),
                });
            } catch (e) {
                console.error("Lab save error:", e);
            }
            setIsSaving(false);
        }
    };

    return (
        <div className="card lab-panel" id="lab-results-panel">
            <h2 className="card__title">Tahlil Sonuçları</h2>

            {/* Test Entry Row */}
            <div className="lab-entry-row">
                <select
                    className="form-input lab-entry__select"
                    value={selectedTest}
                    onChange={(e) => setSelectedTest(e.target.value)}
                    id="lab-test-select"
                >
                    <option value="">Tahlil seçin</option>
                    {categories.map((cat) => (
                        <optgroup key={cat} label={cat}>
                            {labCodes
                                .filter((l) => l.category === cat)
                                .map((l) => (
                                    <option key={l.code} value={l.code}>
                                        {l.name}
                                    </option>
                                ))}
                        </optgroup>
                    ))}
                </select>

                <input
                    className="form-input lab-entry__value"
                    type="number"
                    step="any"
                    value={testValue}
                    onChange={(e) => setTestValue(e.target.value)}
                    placeholder="Değer"
                    id="lab-test-value"
                />

                <input
                    className="form-input lab-entry__date"
                    type="date"
                    value={testDate}
                    onChange={(e) => setTestDate(e.target.value)}
                    id="lab-test-date"
                />

                <button
                    className="btn btn--secondary btn--sm"
                    onClick={addEntry}
                    disabled={!selectedTest || !testValue}
                    id="add-lab-btn"
                >
                    + Ekle
                </button>
            </div>

            {/* Entered Values */}
            {entries.length > 0 && (
                <div className="lab-entries">
                    {entries.map((entry, i) => {
                        const ref = labCodes.find((l) => l.code === entry.testCode);
                        return (
                            <div key={i} className="lab-entry-item">
                                <span className="lab-entry-item__name">{ref?.name || entry.testCode}</span>
                                <span className="lab-entry-item__value">{entry.value}</span>
                                <span className="lab-entry-item__date">{entry.date}</span>
                                <button
                                    className="lab-entry-item__remove"
                                    onClick={() => removeEntry(i)}
                                    title="Kaldır"
                                >
                                    ✕
                                </button>
                            </div>
                        );
                    })}

                    <button
                        className="btn btn--primary"
                        onClick={evaluate}
                        disabled={isSaving}
                        id="evaluate-labs-btn"
                        style={{ width: "100%", marginTop: "12px" }}
                    >
                        {isSaving ? "Kaydediliyor..." : "Değerlendir"}
                    </button>
                </div>
            )}

            {/* Risk Results */}
            {riskResult && <RiskFlagBanner riskResult={riskResult} />}
        </div>
    );
}
