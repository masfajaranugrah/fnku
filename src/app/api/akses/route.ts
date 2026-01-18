import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import axios from "axios";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Token tidak ditemukan. Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    // Decode payload token
    const decoded: any = jwt.decode(token);

    const paketId = decoded?.paketId;
    if (!paketId) {
      return NextResponse.json(
        { error: "paketId not found in token" },
        { status: 400 }
      );
    }

    // ============================
    // 🔥 GET DETAIL PAKET BY ID
    // ============================

    const response = await axios.get(`${process.env.API}/paket/packages/${paketId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return NextResponse.json({
      paketId,
      paketData: response.data
    });

  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to process request" },
      { status: 500 }
    );
  }
}
