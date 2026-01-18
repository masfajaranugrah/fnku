"use client";

import React, { useState, useRef, useEffect } from "react";
import { useNotifications } from "@/providers/NotificationProvider";

const NotificationPanel: React.FC = () => {
    const { notifications, unreadCount, loading, markAsRead, markAllAsRead } = useNotifications();
    const [isOpen, setIsOpen] = useState(false);
    const panelRef = useRef<HTMLDivElement>(null);

    // Close panel when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isOpen]);

    const getTypeStyles = (type: string) => {
        switch (type) {
            case "success":
                return { icon: "check_circle", color: "text-emerald-500" };
            case "warning":
                return { icon: "warning", color: "text-amber-500" };
            case "error":
                return { icon: "error", color: "text-red-500" };
            default:
                return { icon: "info", color: "text-blue-500" };
        }
    };

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return "Baru saja";
        if (diffMins < 60) return `${diffMins}m yang lalu`;
        if (diffHours < 24) return `${diffHours}j yang lalu`;
        if (diffDays < 7) return `${diffDays}h yang lalu`;
        return date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
    };

    return (
        <div ref={panelRef} className="relative">
            {/* Bell Button */}
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1f2a44] rounded-xl transition-colors"
            >
                <i className="material-symbols-outlined text-2xl">notifications</i>
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-5 h-5 flex items-center justify-center bg-red-500 text-white text-xs font-bold rounded-full px-1">
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                )}
            </button>

            {/* Dropdown Panel */}
            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-[#0c1427] border border-slate-200 dark:border-[#1f2a44] rounded-2xl shadow-2xl z-50 overflow-hidden">
                    {/* Header */}
                    <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-[#1f2a44]">
                        <h3 className="font-semibold text-slate-800 dark:text-white">Notifikasi</h3>
                        {unreadCount > 0 && (
                            <button
                                type="button"
                                onClick={markAllAsRead}
                                className="text-xs text-primary-500 hover:text-primary-600 font-medium"
                            >
                                Tandai semua dibaca
                            </button>
                        )}
                    </div>

                    {/* Content */}
                    <div className="max-h-[400px] overflow-y-auto">
                        {loading && notifications.length === 0 ? (
                            <div className="flex items-center justify-center py-12">
                                <div className="animate-spin w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full" />
                            </div>
                        ) : notifications.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-slate-400 dark:text-slate-500">
                                <i className="material-symbols-outlined text-4xl mb-2">notifications_off</i>
                                <p className="text-sm">Tidak ada notifikasi</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100 dark:divide-[#1f2a44]">
                                {notifications.map((notification) => {
                                    const styles = getTypeStyles(notification.type);
                                    return (
                                        <button
                                            key={notification.id}
                                            type="button"
                                            onClick={() => {
                                                if (!notification.read) {
                                                    markAsRead(notification.id);
                                                }
                                            }}
                                            className={`w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-[#111c32] transition-colors ${!notification.read ? "bg-primary-50/50 dark:bg-primary-900/10" : ""
                                                }`}
                                        >
                                            <div className="flex gap-3">
                                                <div className={`flex-shrink-0 ${styles.color}`}>
                                                    <i className="material-symbols-outlined text-xl">{styles.icon}</i>
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <p
                                                            className={`text-sm truncate ${notification.read
                                                                    ? "text-slate-600 dark:text-slate-400"
                                                                    : "font-semibold text-slate-800 dark:text-white"
                                                                }`}
                                                        >
                                                            {notification.title}
                                                        </p>
                                                        {!notification.read && (
                                                            <span className="flex-shrink-0 w-2 h-2 bg-primary-500 rounded-full mt-1.5" />
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                                                        {notification.message}
                                                    </p>
                                                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                                                        {formatTime(notification.createdAt)}
                                                    </p>
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    {notifications.length > 0 && (
                        <div className="px-4 py-2 border-t border-slate-100 dark:border-[#1f2a44]">
                            <a
                                href="/notifications"
                                className="block text-center text-sm text-primary-500 hover:text-primary-600 font-medium py-1"
                            >
                                Lihat semua notifikasi
                            </a>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default NotificationPanel;
