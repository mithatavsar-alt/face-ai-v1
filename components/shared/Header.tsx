"use client";

import React from "react";

export default function Header() {
    return (
        <header className="header" id="main-header">
            <div className="header__left">
                <h1 className="header__title">Antigravity Dynamic Face AI</h1>
            </div>
            <div className="header__right">
                <span className="header__badge">Clinical Decision Support</span>
            </div>
        </header>
    );
}
