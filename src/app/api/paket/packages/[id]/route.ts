import axios from "axios";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET(req: Request, context: any) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Token tidak ditemukan. Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    // WAJIB di-await sesuai Next.js warning
    const { id: paketId } = await context.params;

    if (!paketId) {
      return NextResponse.json(
        { message: "paketId harus diberikan di URL." },
        { status: 400 }
      );
    }

    const res = await axios.get(`${process.env.API}/paket/packages/${paketId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return NextResponse.json(res.data, { status: 200 });
  } catch (error: any) {

    return NextResponse.json(
      {
        message: "Terjadi kesalahan saat mengambil detail paket.",
        detail: error?.response?.data || error.message,
      },
      { status: error?.response?.status || 500 }
    );
  }
}
