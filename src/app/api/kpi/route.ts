import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import axios from "axios";

 

// ==================================================
// GET: /api/kpi  --> Fetch KPI by companyId
// ==================================================
export async function GET(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Token tidak ditemukan. Silakan login." },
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
        { message: "companyId tidak ditemukan di token." },
        { status: 400 }
      );
    }

    // Request API ke backend KPI
    const response = await axios.get(`${process.env.API}/kpi/${companyId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      withCredentials: true,
    });

    return NextResponse.json({
      success: true,
      data: response.data ?? [],
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        error: "Gagal memuat KPI",
        details: err.response?.data ?? err.message,
      },
      { status: 500 }
    );
  }
}

// ==================================================
// POST (Optional jika nanti membuat KPI baru)
// ==================================================
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Token tidak ditemukan" },
        { status: 401 }
      );
    }

    // Ambil user yang login
    const userRes = await axios.get(`${process.env.API}/member/me`, {
      headers: { Authorization: `Bearer ${token}` },
      withCredentials: true,
    });

    const user = userRes.data?.data;
    const companyId = user?.companyId;
    const createdBy = user?.id;

    if (!companyId) {
      return NextResponse.json(
        { message: "companyId tidak ditemukan" },
        { status: 400 }
      );
    }

    const payload = {
      ...body,
      createdBy,
    };

    const createRes = await axios.post(
      `${process.env.API}/kpi/${companyId}`,
      payload,
      {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      }
    );

    return NextResponse.json(createRes.data);
  } catch (err: any) {
    return NextResponse.json(
      {
        error: "Gagal membuat KPI",
        details: err.response?.data ?? err.message,
      },
      { status: 500 }
    );
  }
}
