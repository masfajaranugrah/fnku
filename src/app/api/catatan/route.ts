import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import axios from "axios";


export async function GET() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("accessToken")?.value;

        if (!token) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const res = await axios.get(`${process.env.API}/note`, {
            headers: { Authorization: `Bearer ${token}` },
        });

        return NextResponse.json({
            success: true,
            data: res.data.data || [],
        });
    } catch (error: unknown) {
        return NextResponse.json({
            success: true,
            data: [],
        });
    }
}

export async function POST(req: Request) {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("accessToken")?.value;

        if (!token) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();

        const res = await axios.post(`${process.env.API}/note`, body, {
            headers: { Authorization: `Bearer ${token}` },
        });

        return NextResponse.json({
            success: true,
            data: res.data.data,
        });
    } catch (error: unknown) {
        return NextResponse.json(
            { success: false, message: "Gagal membuat catatan" },
            { status: 500 }
        );
    }
}

export async function PUT(req: Request) {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("accessToken")?.value;

        if (!token) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { id, ...updateData } = body;

        const res = await axios.put(`${process.env.API}/note/${id}`, updateData, {
            headers: { Authorization: `Bearer ${token}` },
        });

        return NextResponse.json({
            success: true,
            data: res.data.data,
        });
    } catch (error: unknown) {
        return NextResponse.json(
            { success: false, message: "Gagal memperbarui catatan" },
            { status: 500 }
        );
    }
}

export async function DELETE(req: Request) {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("accessToken")?.value;

        if (!token) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json({ message: "ID required" }, { status: 400 });
        }

        await axios.delete(`${process.env.API}/note/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
        });

        return NextResponse.json({
            success: true,
            message: "Catatan dihapus",
        });
    } catch (error: unknown) {
        return NextResponse.json(
            { success: false, message: "Gagal menghapus catatan" },
            { status: 500 }
        );
    }
}
