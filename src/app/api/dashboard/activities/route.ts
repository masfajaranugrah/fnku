import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import axios from "axios";

interface Activity {
    id: string;
    type: "absensi" | "sprint" | "kpi" | "member";
    title: string;
    description: string;
    time: string;
}

export async function GET() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("accessToken")?.value;

        if (!token) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const headers = { Authorization: `Bearer ${token}` };
        const API = process.env.API;

        // Get companyId first
        const meRes = await axios.get(`${API}/member/me`, { headers });
        const companyId = meRes.data?.data?.companyId;

        if (!companyId) {
            return NextResponse.json({ success: true, data: [] });
        }

        const activities: Activity[] = [];

        // Fetch recent absensi
        try {
            const absensiRes = await axios.get(`${API}/absensi/${companyId}`, { headers });
            const absensiList = absensiRes.data?.data || [];

            absensiList.slice(0, 5).forEach((a: any, index: number) => {
                activities.push({
                    id: a.id || `absensi-${index}`,
                    type: "absensi",
                    title: `${a.user?.firstName || "Karyawan"} hadir`,
                    description: a.type || "HADIR",
                    time: formatTime(a.createdAt),
                });
            });
        } catch (err) {
            // Ignore error
        }

        // Fetch recent sprints
        try {
            const sprintRes = await axios.get(`${API}/sprint/${companyId}`, { headers });
            const sprints = sprintRes.data?.data || [];

            sprints.slice(0, 3).forEach((s: any, index: number) => {
                activities.push({
                    id: s.id || `sprint-${index}`,
                    type: "sprint",
                    title: s.name,
                    description: `Status: ${s.status}`,
                    time: formatTime(s.updatedAt || s.createdAt),
                });
            });
        } catch (err) {
            // Ignore error
        }

        // Fetch recent KPI
        try {
            const kpiRes = await axios.get(`${API}/kpi`, { headers });
            const kpis = kpiRes.data?.data || [];

            kpis.slice(0, 3).forEach((k: any, index: number) => {
                const progress = k.target ? Math.round((k.achieved / k.target) * 100) : 0;
                activities.push({
                    id: k.id || `kpi-${index}`,
                    type: "kpi",
                    title: k.title,
                    description: `Progress: ${progress}%`,
                    time: formatTime(k.updatedAt || k.createdAt),
                });
            });
        } catch (err) {
            // Ignore error
        }

        // Sort by time (most recent first)
        activities.sort((a, b) => {
            return new Date(b.time).getTime() - new Date(a.time).getTime();
        });

        return NextResponse.json({
            success: true,
            data: activities.slice(0, 10),
        });
    } catch (error: any) {
        return NextResponse.json(
            { success: false, message: "Failed to fetch activities" },
            { status: 500 }
        );
    }
}

function formatTime(dateString: string): string {
    if (!dateString) return "";

    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Baru saja";
    if (diffMins < 60) return `${diffMins} menit lalu`;
    if (diffHours < 24) return `${diffHours} jam lalu`;
    if (diffDays < 7) return `${diffDays} hari lalu`;

    return date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}
