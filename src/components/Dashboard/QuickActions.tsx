"use client";

import React from "react";
import Link from "next/link";

interface QuickAction {
    title: string;
    description: string;
    href: string;
    icon: string;
    color: string;
    bgColor: string;
}

const QuickActions: React.FC = () => {
    const actions: QuickAction[] = [
        {
            title: "Absensi",
            description: "Catat kehadiran hari ini",
            href: "/absensi",
            icon: "fingerprint",
            color: "text-emerald-600 dark:text-emerald-400",
            bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
        },
        {
            title: "Sprint",
            description: "Lihat sprint aktif",
            href: "/sprint",
            icon: "sprint",
            color: "text-amber-600 dark:text-amber-400",
            bgColor: "bg-amber-100 dark:bg-amber-900/30",
        },
        {
            title: "Standup",
            description: "Daily standup meeting",
            href: "/standup",
            icon: "groups",
            color: "text-blue-600 dark:text-blue-400",
            bgColor: "bg-blue-100 dark:bg-blue-900/30",
        },
        {
            title: "Laporan",
            description: "Lihat laporan KPI",
            href: "/laporan",
            icon: "assessment",
            color: "text-purple-600 dark:text-purple-400",
            bgColor: "bg-purple-100 dark:bg-purple-900/30",
        },
    ];

    return (
        <div className="bg-white dark:bg-[#0c1427] rounded-2xl p-6 border border-slate-100 dark:border-[#1f2a44] shadow-sm">
            <h4 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Aksi Cepat</h4>

            <div className="grid grid-cols-2 gap-3">
                {actions.map((action, index) => (
                    <Link
                        key={index}
                        href={action.href}
                        className="group flex flex-col p-4 rounded-xl border border-slate-100 dark:border-[#1f2a44] hover:border-primary-500/50 hover:shadow-md transition-all duration-200"
                    >
                        <div
                            className={`w-10 h-10 ${action.bgColor} rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-200`}
                        >
                            <i className={`material-symbols-outlined text-xl ${action.color}`}>
                                {action.icon}
                            </i>
                        </div>
                        <h5 className="text-sm font-semibold text-slate-800 dark:text-white mb-0.5">
                            {action.title}
                        </h5>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            {action.description}
                        </p>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default QuickActions;
