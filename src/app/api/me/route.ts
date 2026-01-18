import axios from "axios";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token)
      return NextResponse.json({ message: "Silakan login" }, { status: 401 });

    const res = await axios.get(`${process.env.API}/member/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return NextResponse.json({ success: true, data: res.data });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.response?.data?.message || "Gagal mendapatkan data" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;

  if (!token)
    return NextResponse.json({ message: "Token tidak ditemukan." }, { status: 401 });

  const body = await req.json();
   try {
    const res = await axios.put(`${process.env.API}/member/me/profile`, body, {
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      withCredentials: true,
    });
    return NextResponse.json(res.data, { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      { message: "Gagal update profile", detail: err.response?.data || err.message },
      { status: err.response?.status || 500 }
    );
  }
}
