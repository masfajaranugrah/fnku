"use client";

import React, { useState, useEffect } from "react";

const Fullscreen: React.FC = () => {
    const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

    // Sync state with actual fullscreen status
    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };

        document.addEventListener("fullscreenchange", handleFullscreenChange);
        return () => {
            document.removeEventListener("fullscreenchange", handleFullscreenChange);
        };
    }, []);

    const handleToggleFullscreen = async () => {
        try {
            if (!document.fullscreenElement) {
                await document.documentElement.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
        } catch (err: unknown) {
            if (err instanceof Error) {
            } else {
            }
        }
    };

    return (
        <button
            type="button"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-gray-50 dark:bg-[#1f2a44] text-gray-600 dark:text-gray-300 hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-900/30 dark:hover:text-primary-400 transition-all"
            onClick={handleToggleFullscreen}
            aria-label={isFullscreen ? "Keluar dari layar penuh" : "Masuk ke layar penuh"}
            title={isFullscreen ? "Keluar dari layar penuh" : "Layar penuh"}
        >
            <i className="material-symbols-outlined !text-xl">
                {isFullscreen ? "fullscreen_exit" : "fullscreen"}
            </i>
        </button>
    );
};

export default Fullscreen;
