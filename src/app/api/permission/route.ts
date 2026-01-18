import { NextResponse } from "next/server";
import axios from "axios";
import { cookies } from "next/headers";


async function getTokenAndCompanyId() {
      const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;

  if (!token) {
    return { error: NextResponse.json(
      { message: "Token tidak ditemukan. Silakan login terlebih dahulu." },
      { status: 401 }
    ) };
  }

  try {
    // Decode JWT untuk ambil companyId
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(Buffer.from(base64, "base64").toString());
    const companyId = payload.companyId || payload.company_id;

    if (!companyId) {
      return { error: NextResponse.json(
        { message: "Perusahaan tidak ditemukan pada token." },
        { status: 400 }
      ) };
    }

    return { token, companyId };
  } catch (err) {
    return { error: NextResponse.json(
      { message: "Token tidak valid." },
      { status: 400 }
    ) };
  }
}

export async function GET() {
  const { token, companyId, error } = await getTokenAndCompanyId();
  if (error) return error;

  try {
    const res = await axios.get(`${process.env.API}/permission/${companyId}`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      withCredentials: true,
    });

    const roles = Array.isArray(res.data) ? res.data : res.data.data || [];

    return NextResponse.json(roles);
  } catch (error: any) {
    return NextResponse.json(
      { error: "Gagal mengambil roles" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const { token, companyId, error } = await getTokenAndCompanyId();
  if (error) return error;

  try {
    const body = await req.json();

    if (!body.name || !body.description) {
      return NextResponse.json(
        { message: "Nama dan deskripsi wajib diisi." },
        { status: 400 }
      );
    }

    const res = await axios.post(
      `${process.env.API}/permission/${companyId}`,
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
      { status: 500 }
    );
  }
}
