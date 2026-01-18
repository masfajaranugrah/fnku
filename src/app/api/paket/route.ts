import axios from "axios";
import { NextResponse } from "next/server";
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

    // Decode JWT untuk ambil payload
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(Buffer.from(base64, "base64").toString());
    const companyId = payload.companyId || payload.company_id;

    if (!companyId) {
      return NextResponse.json(
        { message: "companyId tidak ditemukan di dalam token." },
        { status: 400 }
      );
    }

    // Hit API backend untuk ambil paket
    const res = await axios.get(`${process.env.API}/paket/packages`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      withCredentials: true,
    });
     // Pastikan res.data adalah array sebelum filter
    let packagesArray: any[] = [];
    if (Array.isArray(res.data)) {
      packagesArray = res.data;
    } else if (Array.isArray(res.data.data)) {
      packagesArray = res.data.data;
    } else if (Array.isArray(res.data.paket)) {
      packagesArray = res.data.paket;
    } else {
      console.warn("res.data bukan array:", res.data);
    }
    // Filter paket dengan nama "SaaS"
    const filteredPackages = packagesArray.filter(
      (paket: any) => (paket.name ?? "").toLowerCase() !== "saas"
    );

    return NextResponse.json(filteredPackages, { status: 200 });
  } catch (error: any) {

    const status = error?.response?.status || 500;
    const message =
      status === 403
        ? "Akses ditolak. Token tidak valid atau tidak memiliki izin."
        : "Terjadi kesalahan saat mengambil data paket.";

    return NextResponse.json(
      {
        message,
        detail: error?.response?.data || error.message,
      },
      { status }
    );
  }
}
