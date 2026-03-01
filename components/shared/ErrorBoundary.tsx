"use client";

import React from "react";

interface ErrorBoundaryProps {
    children: React.ReactNode;
    fallback?: React.ReactNode;
}

interface ErrorBoundaryState {
    hasError: boolean;
    error: Error | null;
}

export default class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
    constructor(props: ErrorBoundaryProps) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error): ErrorBoundaryState {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, info: React.ErrorInfo) {
        console.error("ErrorBoundary caught:", error, info);
    }

    render() {
        if (this.state.hasError) {
            if (this.props.fallback) return this.props.fallback;

            return (
                <div className="card" style={{ textAlign: "center", padding: "40px 20px" }}>
                    <h2 style={{ color: "var(--error)", marginBottom: "12px" }}>⚠ Bir hata oluştu</h2>
                    <p style={{ color: "var(--text-muted)", marginBottom: "16px", fontSize: "14px" }}>
                        {this.state.error?.message || "Beklenmeyen bir hata meydana geldi."}
                    </p>
                    <button
                        className="btn btn--primary btn--sm"
                        onClick={() => this.setState({ hasError: false, error: null })}
                    >
                        Tekrar Dene
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}
