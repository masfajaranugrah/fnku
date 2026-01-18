"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";

interface Activity {
    id: string;
    type: "absensi" | "sprint" | "kpi" | "member";
    title: string;
    description: string;
    time: string;
    icon: string;
    color: string;
}

const RecentActivity: React.FC = () => {
    const [activities, setActivities] = useState<Activity[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchActivities = async () => {
            try {
                const res = await axios.get("/api/dashboard/activities", { withCredentials: true });
                if (res.data?.data) {
                    setActivities(res.data.data);
                }
            } catch (err) {
                // Fallback to empty state
                setActivities([]);
            } finally {
                setLoading(false);
            }
        };

        fetchActivities();
    }, []);

    const getIconStyle = (type: string) => {
        switch (type) {
            case "absensi":
                return { icon: "how_to_reg", bg: "bg-emerald-100 dark:bg-emerald-900/30", text: "text-emerald-600 dark:text-emerald-400" };
            case "sprint":
                return { icon: "sprint", bg: "bg-amber-100 dark:bg-amber-900/30", text: "text-amber-600 dark:text-amber-400" };
            case "kpi":
                return { icon: "trending_up", bg: "bg-purple-100 dark:bg-purple-900/30", text: "text-purple-600 dark:text-purple-400" };
            case "member":
                return { icon: "person_add", bg: "bg-blue-100 dark:bg-blue-900/30", text: "text-blue-600 dark:text-blue-400" };
            default:
                return { icon: "info", bg: "bg-slate-100 dark:bg-slate-800", text: "text-slate-600 dark:text-slate-400" };
        }
    };

    if (loading) {
        return (
            <div className="bg-white dark:bg-[#0c1427] rounded-2xl p-6 border border-slate-100 dark:border-[#1f2a44] shadow-sm">
                <h4 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Aktivitas Terbaru</h4>
                <div className="space-y-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="flex gap-4 animate-pulse">
                            <div className="w-10 h-10 bg-slate-200 dark:bg-slate-700 rounded-xl" />
                            <div className="flex-1">
                                <div className="h-4 w-32 bg-slate-200 dark:bg-slate-700 rounded mb-2" />
                                <div className="h-3 w-48 bg-slate-200 dark:bg-slate-700 rounded" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-[#0c1427] rounded-2xl p-6 border border-slate-100 dark:border-[#1f2a44] shadow-sm">
            <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-bold text-slate-800 dark:text-white">Aktivitas Terbaru</h4>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                    {activities.length} aktivitas
                </span>
            </div>

            {activities.length === 0 ? (
                <div className="text-center py-8">
                    <i className="material-symbols-outlined text-4xl text-slate-300 dark:text-slate-600 mb-2">
                        history
                    </i>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Belum ada aktivitas</p>
                </div>
            ) : (
                <div className="space-y-4 max-h-[320px] overflow-y-auto pr-2 scrollbar-thin">
                    {activities.map((activity, index) => {
                        const style = getIconStyle(activity.type);
                        return (
                            <div
                                key={activity.id || index}
                                className="flex gap-4 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-[#111c32] transition-colors"
                            >
                                <div
                                    className={`w-10 h-10 ${style.bg} rounded-xl flex items-center justify-center flex-shrink-0`}
                                >
                                    <i className={`material-symbols-outlined text-lg ${style.text}`}>
                                        {style.icon}
                                    </i>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-slate-800 dark:text-white truncate">
                                        {activity.title}
                                    </p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                        {activity.description}
                                    </p>
                                </div>
                                <span className="text-xs text-slate-400 dark:text-slate-500 flex-shrink-0">
                                    {activity.time}
                                </span>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default RecentActivity;
