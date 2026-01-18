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

// Helper: Convert base64 data URL to Blob
function base64ToBlob(base64DataUrl: string): { blob: Blob; filename: string } | null {
  try {
    // Format: data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD...
    const matches = base64DataUrl.match(/^data:(.+);base64,(.+)$/);
    if (!matches) return null;

    const mimeType = matches[1];
    const base64Data = matches[2];
    const extension = mimeType.split("/")[1] || "jpg";

    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: mimeType });

    const filename = `foto_absensi_${Date.now()}.${extension}`;
    return { blob, filename };
  } catch (error) {
    console.error("Error converting base64 to blob:", error);
    return null;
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
    const userFirstName = userRes.data?.data?.firstName;
    if (!userId) return NextResponse.json({ message: "User ID tidak ditemukan" }, { status: 400 });

    let url = `${process.env.API}/absensi/${companyId}?userId=${userId}`;
    if (tanggal) url += `&tanggal=${tanggal}`;

    const res = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });

    // Debug: log response dari backend
    console.log("=== GET ABSENSI RESPONSE ===");
    console.log("Raw data:", JSON.stringify(res.data?.data?.[0] || res.data?.data, null, 2));
    console.log("============================");

    // Map data untuk include user info dan type dari status_absensi
    const absensiData = res.data?.data || [];
    const mappedData = Array.isArray(absensiData)
      ? absensiData.map((item: any) => ({
        ...item,
        type: item.type || item.status_absensi || "-", // type dari status_absensi
        user: item.user || { id: userId, firstName: userFirstName },
      }))
      : [{
        ...absensiData,
        type: absensiData.type || absensiData.status_absensi || "-",
        user: absensiData.user || { id: userId, firstName: userFirstName },
      }];

    return NextResponse.json({ success: true, data: mappedData, message: "Data absensi ditemukan" });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.response?.data?.message || "Gagal mengambil data absensi" },
      { status: 500 }
    );
  }
}


export async function POST(req: Request) {
  const { token, companyId, error } = await getTokenAndCompanyId();
  if (error) return error;

  try {
    const body = await req.json();
    const { type, latitude, longitude, foto, keterangan } = body;

    if (!type) {
      return NextResponse.json(
        { success: false, message: "Type absensi tidak diberikan" },
        { status: 400 }
      );
    }

    // Ambil userId
    const userRes = await axios.get(`${process.env.API}/member/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const userId = userRes.data?.data?.id;

    // =========================
    // Tanggal & waktu WIB
    // =========================
    const nowDate = new Date();
    // sv-SE + timeZone Asia/Jakarta → format YYYY-MM-DD HH:MM:SS
    const [today, now] = nowDate
      .toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" })
      .split(" ");

    // Ambil semua absensi dari company
    const checkRes = await axios.get(
      `${process.env.API}/absensi/${companyId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    // Handle jika data kosong atau undefined
    const absensiData = checkRes.data?.data;
    const allAbsensi = Array.isArray(absensiData) ? absensiData : (absensiData ? [absensiData] : []);

    // Filter hanya absensi milik user yang sedang login
    const userAbsensi = allAbsensi.filter((a: any) => a.userId === userId);

    // Cari absensi user HARI INI
    const todayAbsensi = userAbsensi.find((a: any) => a.tanggal === today);

    console.log("=== DEBUG ABSENSI ===");
    console.log("userId:", userId);
    console.log("tanggal:", today);
    console.log("waktuMasuk:", now);
    console.log("type:", type);
    console.log("latitude:", latitude);
    console.log("longitude:", longitude);
    console.log("foto exists:", !!foto);
    console.log("keterangan:", keterangan);
    console.log("allAbsensi count:", allAbsensi.length);
    console.log("userAbsensi count:", userAbsensi.length);
    console.log("todayAbsensi:", todayAbsensi);
    console.log("=====================");

    // ===== ABSENSI MASUK =====
    if (type === "masuk") {
      // Jika user ini sudah absen masuk hari ini → blok
      if (todayAbsensi?.waktuMasuk) {
        return NextResponse.json(
          { success: false, message: "Anda sudah absen masuk hari ini" },
          { status: 400 }
        );
      }

      if (!foto || !latitude || !longitude) {
        return NextResponse.json(
          { success: false, message: "Foto dan lokasi diperlukan untuk absen masuk" },
          { status: 400 }
        );
      }

      // Convert base64 foto ke Blob untuk FormData
      const formData = new FormData();
      formData.append("userId", userId);
      formData.append("tanggal", today);
      formData.append("waktuMasuk", now);
      formData.append("type", "HADIR");
      formData.append("latitude", latitude.toString());
      formData.append("longitude", longitude.toString());

      // Convert base64 to file and append
      const fotoBlob = base64ToBlob(foto);
      if (fotoBlob) {
        formData.append("foto", fotoBlob.blob, fotoBlob.filename);
      }

      if (keterangan) formData.append("keterangan", keterangan);

      console.log("Sending FormData with foto file:", fotoBlob?.filename);

      const res = await axios.post(`${process.env.API}/absensi/${companyId}`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          // Don't set Content-Type, axios will set it automatically with boundary for FormData
        },
      });

      return NextResponse.json({
        success: true,
        data: res.data,
        message: "Absensi masuk berhasil",
      });
    }


    // ===== ABSENSI IZIN =====
    if (type === "izin") {
      // Cek apakah user sudah absen hari ini
      if (todayAbsensi) {
        return NextResponse.json(
          { success: false, message: "Anda sudah memiliki absensi hari ini" },
          { status: 400 }
        );
      }

      if (!keterangan) {
        return NextResponse.json(
          { success: false, message: "Keterangan wajib diisi untuk absen izin" },
          { status: 400 }
        );
      }

      const formData = new FormData();
      formData.append("userId", userId);
      formData.append("tanggal", today);
      formData.append("type", "IZIN");
      formData.append("keterangan", keterangan);
      formData.append("waktuMasuk", now);

      if (latitude) formData.append("latitude", latitude.toString());
      if (longitude) formData.append("longitude", longitude.toString());

      // Foto opsional untuk izin
      if (foto) {
        const fotoBlob = base64ToBlob(foto);
        if (fotoBlob) {
          formData.append("foto", fotoBlob.blob, fotoBlob.filename);
        }
      }

      const res = await axios.post(`${process.env.API}/absensi/${companyId}`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      return NextResponse.json({
        success: true,
        data: res.data,
        message: "Absensi izin berhasil",
      });
    }

    // ===== ABSENSI SAKIT =====
    if (type === "sakit") {
      // Cek apakah user sudah absen hari ini
      if (todayAbsensi) {
        return NextResponse.json(
          { success: false, message: "Anda sudah memiliki absensi hari ini" },
          { status: 400 }
        );
      }

      if (!keterangan) {
        return NextResponse.json(
          { success: false, message: "Keterangan wajib diisi untuk absen sakit" },
          { status: 400 }
        );
      }

      const formData = new FormData();
      formData.append("userId", userId);
      formData.append("tanggal", today);
      formData.append("type", "SAKIT");
      formData.append("keterangan", keterangan);
      formData.append("waktuMasuk", now);

      if (latitude) formData.append("latitude", latitude.toString());
      if (longitude) formData.append("longitude", longitude.toString());

      // Foto opsional untuk sakit
      if (foto) {
        const fotoBlob = base64ToBlob(foto);
        if (fotoBlob) {
          formData.append("foto", fotoBlob.blob, fotoBlob.filename);
        }
      }

      const res = await axios.post(`${process.env.API}/absensi/${companyId}`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      return NextResponse.json({
        success: true,
        data: res.data,
        message: "Absensi sakit berhasil",
      });
    }

    // ===== TYPE LAIN / PULANG =====
    return NextResponse.json(
      {
        success: false,
        message: "Gunakan endpoint PUT untuk absen pulang",
      },
      { status: 400 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.response?.data?.message || "Gagal submit absensi" },
      { status: 500 }
    );
  }
}



// ✅ PUT: Absen pulang dengan endpoint {{API}}/absensi/{{companyId}}/{{userId}}
// export async function PUT(req: Request) {
//   const { token, companyId, error } = await getTokenAndCompanyId();
//   if (error) return error;
//    try {
//     // Ambil data user
//     const userRes = await axios.get(`${process.env.API}/member/me`, {
//       headers: { Authorization: `Bearer ${token}` },
//     });
//     const userId = userRes.data?.data?.id;
//     if (!userId) return NextResponse.json({ message: "User ID tidak ditemukan" }, { status: 400 });

//     const body = await req.json();
//     const now = body.waktuKeluar ?? new Date().toLocaleTimeString("en-GB", { hour12: false });

//     // Payload untuk absen pulang
//     const payload = {
//       waktuKeluar: now,
//       status_absensi: "Hadir",
//     };
//     // PUT ke endpoint baru
//     const apiRes = await axios.put(
//       `${process.env.API}/absensi/${companyId}/${userId}`,
//       payload,
//       {
//         headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
//       }
//     );
//     return NextResponse.json({
//       success: true,
//       data: apiRes.data ?? {},
//       message: "Absensi pulang berhasil",
//     });
//   } catch (err: any) {
//     return NextResponse.json(
//       {
//         success: false,
//         message: err.response?.data?.message || "Gagal melakukan absensi pulang",
//       },
//       { status: 500 }
//     );
//   }
// }


// PUT: Absen pulang otomatis berdasarkan absensi hari ini
export async function PUT(req: Request) {
  const { token, companyId, error } = await getTokenAndCompanyId();
  if (error) return error;

  try {
    const { searchParams } = new URL(req.url);
    const tanggal = searchParams.get("tanggal") || new Date().toISOString().split("T")[0];

    // Ambil user ID
    const userRes = await axios.get(`${process.env.API}/member/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const userId = userRes.data?.data?.id;
    if (!userId)
      return NextResponse.json({ message: "User ID tidak ditemukan" }, { status: 400 });

    // Ambil absensi hari ini
    const absensiRes = await axios.get(
      `${process.env.API}/absensi/${companyId}?userId=${userId}&tanggal=${tanggal}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const absensi = Array.isArray(absensiRes.data?.data) ? absensiRes.data.data[0] : absensiRes.data?.data;

    if (!absensi || !absensi.id) {
      return NextResponse.json(
        { success: false, message: "Belum ada absensi hari ini" },
        { status: 400 }
      );
    }

    if (absensi.waktuKeluar) {
      return NextResponse.json(
        { success: false, message: "Anda sudah absen pulang hari ini" },
        { status: 400 }
      );
    }

    const now = new Date().toLocaleTimeString("en-GB", { hour12: false });

    const payload = {
      waktuKeluar: now,
      status_absensi: "Hadir",
    };

    // PUT pulang menggunakan ID absensi otomatis
    const apiRes = await axios.put(
      `${process.env.API}/absensi/${companyId}/${absensi.id}`,
      payload,
      {
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      }
    );

    return NextResponse.json({
      success: true,
      data: apiRes.data ?? {},
      message: "Absensi pulang berhasil",
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        message: err.response?.data?.message || "Gagal melakukan absensi pulang",
      },
      { status: 500 }
    );
  }
}