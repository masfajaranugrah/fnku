import axios from "axios";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Token tidak ditemukan. Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    // Decode JWT
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(Buffer.from(base64, "base64").toString());
 
 const companyId = payload.companyId;
    const userId = payload.id;
    if (!companyId || !userId) {
      return NextResponse.json(
        { message: "companyId atau userId tidak ditemukan di token." },
        { status: 400 }
      );
    }

    // Body dari frontend (misalnya packageId)
    const body = await req.json();
    if (!body.packageId) {
      return NextResponse.json(
        { message: "packageId wajib diisi." },
        { status: 400 }
      );
    }

    // 🔥 Hit API backend
    const res = await axios.post(
      `${process.env.API}/buy/paket/subscription/order/${companyId}/${userId}`,
      body,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        withCredentials: true,
      }
    );

    return NextResponse.json(res.data, { status: 200 });
  } catch (error: any) {

    const status = error?.response?.status || 500;

    return NextResponse.json(
      {
        message: "Gagal membuat order paket.",
        detail: error?.response?.data || error.message,
      },
      { status }
    );
  }
}
