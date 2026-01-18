import axios from "axios";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

// ======================================================
// ===============   GET: Ambil Depedensi   =============
// ======================================================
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

    // ===== Decode JWT (manual) =====
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(Buffer.from(base64, "base64").toString());

    const companyId = payload.companyId;

    if (!companyId) {
      return NextResponse.json(
        { message: "companyId tidak ditemukan dalam token." },
        { status: 400 }
      );
    }

    // 🔥 Hit API backend
    const res = await axios.get(
      `${process.env.API}/departement/company/${companyId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        withCredentials: true,
      }
    );

    return NextResponse.json(res.data, { status: 200 });
  } catch (error: any) {
    console.error(
      "Error GET /api/depedensi:",
      error?.response?.data || error.message
    );

    return NextResponse.json(
      {
        message: "Gagal mengambil data depedensi.",
        detail: error?.response?.data || error.message,
      },
      { status: error?.response?.status || 500 }
    );
  }
}

// ======================================================
// ===============   POST: Tambah Depedensi   ===========
// ======================================================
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

    if (!companyId) {
      return NextResponse.json(
        { message: "companyId tidak ditemukan dalam token." },
        { status: 400 }
      );
    }

    // Ambil body dari request
    const body = await req.json();

    const dataToSend = {
      name: body.name,
      description: body.description,
      companyId: companyId,
    };

    // 🔥 POST ke API backend
    const res = await axios.post(
      `${process.env.API}/departement`,
      dataToSend,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return NextResponse.json(res.data, { status: 201 });
  } catch (error: any) {
    console.error(
      "Error POST /api/depedensi:",
      error?.response?.data || error.message
    );

    return NextResponse.json(
      {
        message: "Gagal menambahkan depedensi.",
        detail: error?.response?.data || error.message,
      },
      { status: error?.response?.status || 500 }
    );
  }
}

