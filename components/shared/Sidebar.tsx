"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
    { href: "/", label: "Anasayfa", icon: "⬡" },
    { href: "/analysis", label: "Analiz", icon: "◎" },
    { href: "/advisory", label: "Danışmanlık", icon: "💉" },
    { href: "/patients", label: "Hastalar", icon: "♦" },
    { href: "/reminders", label: "Hatırlatmalar", icon: "🔔" },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="sidebar" id="main-sidebar">
            <div className="sidebar__logo">
                <div className="sidebar__logo-icon">AG</div>
                <div className="sidebar__logo-text">
                    <span className="sidebar__brand">Antigravity</span>
                    <span className="sidebar__sub">Face AI</span>
                </div>
            </div>

            <nav className="sidebar__nav">
                {NAV_ITEMS.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`sidebar__link ${isActive ? "sidebar__link--active" : ""}`}
                            id={`nav-${item.href.replace("/", "") || "home"}`}
                        >
                            <span className="sidebar__link-icon">{item.icon}</span>
                            <span className="sidebar__link-label">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="sidebar__footer">
                <div className="sidebar__doctor">
                    <span className="sidebar__doctor-name">Dr. Müjde Ocak</span>
                    <span className="sidebar__doctor-role">Medikal Estetik</span>
                </div>
            </div>
        </aside>
    );
}
