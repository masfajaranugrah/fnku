import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import axios from "axios";

// Cache for company ID to avoid multiple calls
let cachedCompanyId: string | null = null;

export async function GET() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("accessToken")?.value;

        if (!token) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const headers = { Authorization: `Bearer ${token}` };
        const API = process.env.API;

        // First, get member info to get companyId (single call)
        let companyId = "";
        try {
            const memberRes = await axios.get(`${API}/member/me`, { headers });
            companyId = memberRes.data?.data?.companyId || "";
        } catch {
            return NextResponse.json({ success: false, message: "Failed to get user info" }, { status: 500 });
        }

        if (!companyId) {
            return NextResponse.json({
                success: true,
                data: { totalKaryawan: 0, hadirHariIni: 0, sprintAktif: 0, kpiTercapai: 0 },
            });
        }

        // Parallel fetch for better performance (only one companyId call now)
        const [membersRes, absensiRes, sprintRes, kpiRes] = await Promise.allSettled([
            axios.get(`${API}/admin/${companyId}`, { headers }),
            axios.get(`${API}/absensi/${companyId}`, { headers }),
            axios.get(`${API}/sprint/${companyId}`, { headers }),
            axios.get(`${API}/kpi/${companyId}`, { headers }),
        ]);

        // Calculate stats
        let totalKaryawan = 0;
        let hadirHariIni = 0;
        let sprintAktif = 0;
        let kpiTercapai = 0;

        // Get company members count
        if (membersRes.status === "fulfilled") {
            const members = membersRes.value.data?.data || [];
            totalKaryawan = Array.isArray(members) ? members.length : 0;
        }

        // Count today's attendance
        if (absensiRes.status === "fulfilled") {
            const absensiList = absensiRes.value.data?.data || [];
            const today = new Date().toISOString().split("T")[0];
            hadirHariIni = absensiList.filter((a: any) =>
                a.createdAt?.startsWith(today) && a.type === "HADIR"
            ).length;
        }

        // Count active sprints
        if (sprintRes.status === "fulfilled") {
            const sprints = sprintRes.value.data?.data || [];
            sprintAktif = sprints.filter((s: any) => s.status === "IN_PROGRESS").length;
        }

        // Calculate KPI achievement percentage
        if (kpiRes.status === "fulfilled") {
            const kpis = kpiRes.value.data?.data || [];
            if (kpis.length > 0) {
                const totalProgress = kpis.reduce((sum: number, kpi: any) => {
                    const progress = kpi.target ? (kpi.achieved / kpi.target) * 100 : 0;
                    return sum + Math.min(progress, 100);
                }, 0);
                kpiTercapai = Math.round(totalProgress / kpis.length);
            }
        }

        return NextResponse.json({
            success: true,
            data: {
                totalKaryawan,
                hadirHariIni,
                sprintAktif,
                kpiTercapai,
            },
        });
    } catch (error: any) {
        return NextResponse.json(
            { success: false, message: "Failed to fetch stats" },
            { status: 500 }
        );
    }
}
