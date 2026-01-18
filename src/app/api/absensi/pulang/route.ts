import axios from "axios";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

async function getTokenAndCompanyId() {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;

  if (!token) {
    return { error: NextResponse.json({ message: "Token tidak ditemukan" }, { status: 401 }) };
  }

  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(Buffer.from(base64, "base64").toString());
    const companyId = payload.companyId || payload.company_id;

    if (!companyId) {
      return { error: NextResponse.json({ message: "companyId tidak ditemukan pada token." }, { status: 400 }) };
    }

    return { token, companyId };
  } catch {
    return { error: NextResponse.json({ message: "Token tidak valid." }, { status: 400 }) };
  }
}

// ✅ GET: Ambil data absensi
export async function GET(req: Request) {
  const { token, companyId, error } = await getTokenAndCompanyId();
  if (error) return error;

  try {
    const { searchParams } = new URL(req.url);
    const tanggal = searchParams.get("tanggal");

    const userRes = await axios.get(`${process.env.API}/member/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const userId = userRes.data?.data?.id;
    if (!userId) return NextResponse.json({ message: "User ID tidak ditemukan" }, { status: 400 });

    let url = `${process.env.API}/absensi/${companyId}?userId=${userId}`;
    if (tanggal) url += `&tanggal=${tanggal}`;

    const res = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });

    return NextResponse.json({ success: true, data: res.data?.data || [], message: "Data absensi ditemukan" });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.response?.data?.message || "Gagal mengambil data absensi" },
      { status: 500 }
    );
  }
}

// ✅ POST / PUT: Submit absensi
export async function POST(req: Request) {
  const { token, companyId, error } = await getTokenAndCompanyId();
  if (error) return error;

  try {
    const userRes = await axios.get(`${process.env.API}/member/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const userId = userRes.data?.data?.id;
    if (!userId) return NextResponse.json({ message: "User ID tidak ditemukan" }, { status: 400 });

    const body = await req.json();
    const today = new Date().toISOString().split("T")[0];
    const now = new Date().toLocaleTimeString("en-GB", { hour12: false });

    // Cek absensi hari ini
    const checkRes = await axios.get(`${process.env.API}/absensi/${companyId}?userId=${userId}&tanggal=${today}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const existing = Array.isArray(checkRes.data?.data) ? checkRes.data.data[0] : checkRes.data?.data;

    // ABSEN MASUK (POST)
    if (body.status === "hadir") {
      if (existing?.waktuMasuk) {
        return NextResponse.json({ message: "Anda sudah absen masuk hari ini" }, { status: 400 });
      }

      const payload = {
        userId,
        tanggal: today,
        waktuMasuk: now,
        waktuKeluar: null,
        status_absensi: "Hadir",
        latitude: body.latitude ?? null,
        longitude: body.longitude ?? null,
        foto: body.foto ?? null,
      };

      const res = await axios.post(`${process.env.API}/absensi/${companyId}`, payload, {
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });

      return NextResponse.json({ success: true, data: res.data, message: "Absensi masuk berhasil" });
    }

    // ABSEN PULANG (PUT)
    if (body.status === "pulang") {
      if (!existing) {
        return NextResponse.json({ message: "Belum absen masuk, tidak bisa absen pulang" }, { status: 400 });
      }

      if (existing.waktuKeluar) {
        return NextResponse.json({ message: "Anda sudah absen pulang hari ini" }, { status: 400 });
      }

      const payload = { waktuKeluar: now, status_absensi: "Hadir" };

      const res = await axios.put(`${process.env.API}/absensi/${companyId}/${userId}`, payload, {
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });

      return NextResponse.json({ success: true, data: res.data, message: "Absensi pulang berhasil" });
    }

    return NextResponse.json({ message: "Status absensi tidak valid" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.response?.data?.message || "Gagal submit absensi" },
      { status: 500 }
    );
  }
}