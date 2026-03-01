"use client";

import React, { useState } from "react";
import { generateWhatsAppLink } from "@/lib/whatsapp-templates";

interface WhatsAppMessageProps {
    patientName: string;
    message: string;
    phone?: string;
}

export default function WhatsAppMessage({ patientName, message, phone }: WhatsAppMessageProps) {
    const [phoneNumber, setPhoneNumber] = useState(phone || "");
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(message);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Fallback
            const textarea = document.createElement("textarea");
            textarea.value = message;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand("copy");
            document.body.removeChild(textarea);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const whatsappUrl = phoneNumber ? generateWhatsAppLink(phoneNumber, message) : null;

    return (
        <div className="whatsapp-panel" id="whatsapp-message">
            <div className="whatsapp-panel__header">
                <span className="whatsapp-panel__logo">📱</span>
                <span className="whatsapp-panel__title">WhatsApp Mesajı</span>
                <span className="whatsapp-panel__patient">{patientName}</span>
            </div>

            <div className="whatsapp-panel__phone">
                <label className="form-label" htmlFor="whatsapp-phone">Telefon Numarası</label>
                <input
                    id="whatsapp-phone"
                    className="form-input"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="05XX XXX XX XX"
                />
            </div>

            <div className="whatsapp-panel__preview">
                <div className="whatsapp-bubble">
                    {message}
                </div>
            </div>

            <div className="whatsapp-panel__actions">
                <button
                    className="btn btn--sm btn--secondary"
                    onClick={handleCopy}
                >
                    {copied ? "✓ Kopyalandı!" : "📋 Mesajı Kopyala"}
                </button>

                {whatsappUrl && (
                    <a
                        className="btn btn--sm btn--whatsapp"
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        💬 WhatsApp&apos;ta Aç
                    </a>
                )}
            </div>
        </div>
    );
}
