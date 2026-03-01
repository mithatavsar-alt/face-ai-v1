"use client";

import React, { useCallback, useRef, useState } from "react";

interface ImageUploaderProps {
    onImageLoad: (image: HTMLImageElement, dataUrl: string) => void;
    disabled?: boolean;
}

export default function ImageUploader({ onImageLoad, disabled }: ImageUploaderProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [preview, setPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFile = useCallback(
        (file: File) => {
            if (!file.type.startsWith("image/")) return;

            const reader = new FileReader();
            reader.onload = (e) => {
                const dataUrl = e.target?.result as string;
                setPreview(dataUrl);

                const img = new Image();
                img.onload = () => onImageLoad(img, dataUrl);
                img.src = dataUrl;
            };
            reader.readAsDataURL(file);
        },
        [onImageLoad]
    );

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setIsDragging(false);
            const file = e.dataTransfer.files[0];
            if (file) handleFile(file);
        },
        [handleFile]
    );

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback(() => setIsDragging(false), []);

    const handleClick = () => fileInputRef.current?.click();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) handleFile(file);
    };

    return (
        <div className="upload-card">
            <div
                className={`upload-zone ${isDragging ? "upload-zone--active" : ""} ${disabled ? "upload-zone--disabled" : ""}`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={disabled ? undefined : handleClick}
                role="button"
                tabIndex={0}
                id="image-upload-zone"
            >
                {preview ? (
                    <div className="upload-preview">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={preview} alt="Yüklenen fotoğraf" className="upload-preview__img" />
                        <p className="upload-preview__hint">Değiştirmek için tıklayın</p>
                    </div>
                ) : (
                    <div className="upload-placeholder">
                        <svg className="upload-placeholder__icon" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M24 8L24 32" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                            <path d="M16 16L24 8L32 16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M8 28V36C8 38.2091 9.79086 40 12 40H36C38.2091 40 40 38.2091 40 36V28" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                        </svg>
                        <p className="upload-placeholder__title">Yüz fotoğrafı yükleyin</p>
                        <p className="upload-placeholder__subtitle">Sürükle-bırak veya tıklayın • JPG, PNG</p>
                        <p className="upload-placeholder__info">Minimum 400px çözünürlük</p>
                    </div>
                )}
            </div>

            <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleChange}
                className="upload-input-hidden"
                id="image-file-input"
            />
        </div>
    );
}
