import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import axios from "axios";


// ==================================================
// GET: /api/sprint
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

    // Decode JWT manual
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

    // Axios GET
    const response = await axios.get(`${process.env.API}/sprint/${companyId}`, {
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
        error: "Gagal memuat sprint",
        details: err.response?.data ?? err.message,
      },
      { status: 500 }
    );
  }
}

// ==================================================
// POST: /api/sprint
// ==================================================
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Ambil token dari cookie
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Token tidak ditemukan" },
        { status: 401 }
      );
    }

    // GET user data via axios (member/me)
    const userRes = await axios.get(`${process.env.API}/member/me`, {
      headers: { Authorization: `Bearer ${token}` },
      withCredentials: true,
    });

    // Debug: log response untuk melihat struktur data
    console.log("=== MEMBER/ME RESPONSE ===");
    console.log("Full response:", JSON.stringify(userRes.data, null, 2));
    console.log("==========================");

    const user = userRes.data?.data;
    const companyId = user?.companyId;
    const createdBy = user?.id;

    if (!companyId) {
      return NextResponse.json(
        { message: "companyId tidak ditemukan" },
        { status: 400 }
      );
    }

    if (!createdBy) {
      return NextResponse.json(
        { message: "userId (createdBy) tidak ditemukan" },
        { status: 400 }
      );
    }

    const normalizeDate = (d: any) => {
      if (!d) return null;
      const dt = new Date(d);
      return isNaN(dt.getTime()) ? null : dt.toISOString();
    };

    const newBody = {
      createdBy,
      name: body.name,
      goal: body.goal,
      description: body.description,
      startDate: normalizeDate(body.startDate),
      endDate: normalizeDate(body.endDate),
      status: body.status,
      storyPoints: Number(body.storyPoints || 0),
      progress: Number(body.progress || 0),
    };

    console.log("=== CREATE SPRINT PAYLOAD ===");
    console.log("Payload:", newBody);
    console.log("=============================");

    // Axios POST
    const createRes = await axios.post(
      `${process.env.API}/sprint/${companyId}`,
      newBody,
      {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      }
    );

    return NextResponse.json(createRes.data);
  } catch (err: any) {
    console.error("POST Sprint Error:", err.response?.data || err.message);
    return NextResponse.json(
      {
        error: "Gagal membuat sprint",
        details: err.response?.data ?? err.message,
      },
      { status: 500 }
    );
  }
}
