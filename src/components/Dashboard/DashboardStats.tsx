"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";

interface StatsData {
    totalKaryawan: number;
    hadirHariIni: number;
    sprintAktif: number;
    kpiTercapai: number;
}

const DashboardStats: React.FC = () => {
    const [stats, setStats] = useState<StatsData>({
        totalKaryawan: 0,
        hadirHariIni: 0,
        sprintAktif: 0,
        kpiTercapai: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get("/api/dashboard/stats", { withCredentials: true });
                if (res.data?.data) {
                    setStats(res.data.data);
                }
            } catch (err) {
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const statCards = [
        {
            title: "Total Karyawan",
            value: stats.totalKaryawan,
            icon: "group",
            color: "from-blue-500 to-blue-600",
            bgColor: "bg-blue-50 dark:bg-blue-900/20",
            textColor: "text-blue-600 dark:text-blue-400",
        },
        {
            title: "Hadir Hari Ini",
            value: stats.hadirHariIni,
            icon: "how_to_reg",
            color: "from-emerald-500 to-emerald-600",
            bgColor: "bg-emerald-50 dark:bg-emerald-900/20",
            textColor: "text-emerald-600 dark:text-emerald-400",
        },
        {
            title: "Sprint Aktif",
            value: stats.sprintAktif,
            icon: "sprint",
            color: "from-amber-500 to-amber-600",
            bgColor: "bg-amber-50 dark:bg-amber-900/20",
            textColor: "text-amber-600 dark:text-amber-400",
        },
        {
            title: "KPI Tercapai",
            value: `${stats.kpiTercapai}%`,
            icon: "trending_up",
            color: "from-purple-500 to-purple-600",
            bgColor: "bg-purple-50 dark:bg-purple-900/20",
            textColor: "text-purple-600 dark:text-purple-400",
        },
    ];

    if (loading) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
                {[1, 2, 3, 4].map((i) => (
                    <div
                        key={i}
                        className="animate-pulse bg-white dark:bg-[#0c1427] rounded-2xl p-6 border border-slate-100 dark:border-[#1f2a44]"
                    >
                        <div className="h-12 w-12 bg-slate-200 dark:bg-slate-700 rounded-xl mb-4" />
                        <div className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded mb-2" />
                        <div className="h-8 w-16 bg-slate-200 dark:bg-slate-700 rounded" />
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
            {statCards.map((card, index) => (
                <div
                    key={index}
                    className="relative overflow-hidden bg-white dark:bg-[#0c1427] rounded-2xl p-6 border border-slate-100 dark:border-[#1f2a44] shadow-sm hover:shadow-lg transition-all duration-300 group"
                >
                    {/* Background gradient effect */}
                    <div
                        className={`absolute inset-0 bg-gradient-to-br ${card.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}
                    />

                    {/* Icon */}
                    <div
                        className={`w-12 h-12 ${card.bgColor} rounded-xl flex items-center justify-center mb-4`}
                    >
                        <i className={`material-symbols-outlined text-2xl ${card.textColor}`}>
                            {card.icon}
                        </i>
                    </div>

                    {/* Content */}
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                        {card.title}
                    </p>
                    <h3 className="text-3xl font-bold text-slate-800 dark:text-white">
                        {card.value}
                    </h3>

                    {/* Decorative corner */}
                    <div
                        className={`absolute -bottom-2 -right-2 w-20 h-20 bg-gradient-to-br ${card.color} rounded-full opacity-10 group-hover:opacity-20 transition-opacity duration-300`}
                    />
                </div>
            ))}
        </div>
    );
};

export default DashboardStats;
