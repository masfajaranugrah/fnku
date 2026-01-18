import axios from "axios";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export const runtime = "nodejs";

export async function GET() {

  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;

  if (!token) {
    return NextResponse.json(
      { message: "Token tidak ditemukan. Silakan login terlebih dahulu." },
      { status: 401 }
    );
  }

  // Decode JWT
  let payload: any;
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) throw new Error("Format JWT salah");

    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = Buffer.from(base64, "base64").toString("utf-8");

    payload = JSON.parse(decoded);
  } catch {
    return NextResponse.json(
      { message: "Token tidak valid. Silakan login ulang." },
      { status: 401 }
    );
  }

  const companyId = payload.companyId || payload.company_id;

  if (!companyId) {
    return NextResponse.json(
      { message: "companyId tidak ditemukan di dalam token." },
      { status: 400 }
    );
  }

  if (!process.env.API) {
    return NextResponse.json(
      { message: "Environment variable API tidak ditemukan." },
      { status: 500 }
    );
  }

  const url = `${process.env.API}/admin/${companyId}`;

  try {
    const res = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      withCredentials: true,
    });

    // **INI YANG KAMU MINTA → console responsenya**

    return NextResponse.json(res.data, { status: 200 });

  } catch (err: any) {

    return NextResponse.json(
      {
        message: "Gagal mengambil data admin.",
        detail: err.response?.data || err.message,
      },
      { status: err.response?.status || 500 }
    );
  }
}

