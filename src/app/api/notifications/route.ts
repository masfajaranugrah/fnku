import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import axios from "axios";


export async function GET() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("accessToken")?.value;

        if (!token) {
            // Return empty array jika tidak ada token (user belum login)
            return NextResponse.json({ success: true, data: [] });
        }

        const res = await axios.get(`${process.env.API}/notification`, {
            headers: { Authorization: `Bearer ${token}` },
        });

        return NextResponse.json({
            success: true,
            data: res.data.data || [],
        });
    } catch (error: unknown) {

        // Return empty array if backend not available yet
        return NextResponse.json({
            success: true,
            data: [],
        });
    }
}

export async function PUT(req: Request) {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("accessToken")?.value;

        if (!token) {
            // Return success jika tidak ada token (user belum login)
            return NextResponse.json({ success: true, message: "No action needed" });
        }

        await axios.put(`${process.env.API}/notification/read-all`, {}, {
            headers: { Authorization: `Bearer ${token}` },
        });

        return NextResponse.json({
            success: true,
            message: "Notifications marked as read",
        });
    } catch (error: unknown) {
        return NextResponse.json(
            { success: false, message: "Failed to update notifications" },
            { status: 500 }
        );
    }
}
