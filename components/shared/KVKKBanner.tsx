"use client";

import React, { useState, useEffect } from "react";

export default function KVKKBanner() {
    const [accepted, setAccepted] = useState(true); // default true to prevent flash

    useEffect(() => {
        const consent = localStorage.getItem("kvkk_consent");
        setAccepted(consent === "accepted");
    }, []);

    const handleAccept = () => {
        localStorage.setItem("kvkk_consent", "accepted");
        localStorage.setItem("kvkk_consent_date", new Date().toISOString());
        setAccepted(true);
    };

    if (accepted) return null;

    return (
        <div className="kvkk-banner" id="kvkk-banner" role="alert">
            <div className="kvkk-banner__content">
                <div className="kvkk-banner__icon">🔒</div>
                <div className="kvkk-banner__text">
                    <p className="kvkk-banner__title">KVKK Aydınlatma Metni</p>
                    <p className="kvkk-banner__desc">
                        Bu sistem, 6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında
                        hasta verilerini işlemektedir. Yüz analizi verileri yalnızca klinik
                        karar destek amacıyla kullanılır ve üçüncü taraflarla paylaşılmaz.
                        Tüm işlemler cihaz üzerinde gerçekleştirilir.
                    </p>
                </div>
                <div className="kvkk-banner__actions">
                    <button className="btn btn--primary btn--sm" onClick={handleAccept}>
                        Kabul Et
                    </button>
                    <a
                        href="https://www.mevzuat.gov.tr/MevzuatMetin/1.5.6698.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn--secondary btn--sm"
                    >
                        KVKK Metni
                    </a>
                </div>
            </div>
        </div>
    );
}
