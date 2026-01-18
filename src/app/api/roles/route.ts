import { NextResponse } from "next/server";
import axios from "axios";
import { cookies } from "next/headers";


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

    // Decode JWT untuk ambil companyId
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(Buffer.from(base64, "base64").toString());

    const companyId = payload.companyId || payload.company_id;

    if (!companyId) {
      return NextResponse.json(
        { message: "Perusahaan tidak ditemukan pada token." },
        { status: 400 }
      );
    }

    const res = await axios.get(
      `${process.env.API}/roles/${companyId}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        withCredentials: true,
      }
    );

    const roles = Array.isArray(res.data)
      ? res.data
      : res.data.data || [];

    return NextResponse.json(roles);
  } catch (error: any) {
    return NextResponse.json(
      { error: "Gagal mengambil roles" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const cookieStore = await     cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Silakan login terlebih dahulu" },
        { status: 401 }
      );
    }

    const body = await req.json();

    if (!body.name || !body.description) {
      return NextResponse.json(
        { message: "Nama dan deskripsi wajib diisi." },
        { status: 400 }
      );
    }

    // Decode JWT untuk ambil companyId
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(Buffer.from(base64, "base64").toString());

    const companyId = payload.companyId || payload.company_id;
    if (!companyId) {
      return NextResponse.json(
        { message: "CompanyId tidak ditemukan dalam token." },
        { status: 400 }
      );
    }

    // Kirim ke backend API: roles/{companyId}
    const res = await axios.post(
      `${process.env.API}/roles/${companyId}`,
      body,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        withCredentials: true,
      }
    );

    return NextResponse.json({
      success: true,
      data: res.data,
      message: "Role berhasil ditambahkan!",
    });

  } catch (error: any) {
    
    return NextResponse.json(
      {
        success: false,
        message:
          error.response?.data?.message ||
          "Gagal menambahkan role. Cek koneksi dan validasi data.",
      },
      { status: error.response?.status || 500 }
    );
  }
}