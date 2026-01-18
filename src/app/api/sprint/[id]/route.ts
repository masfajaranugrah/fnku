import { NextResponse } from "next/server";
import axios from "axios";
import { cookies } from "next/headers";


// ======================================================
// GET SPRINT BY ID
// ======================================================
export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sprintId } = await context.params;

    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json({ message: "Token tidak ditemukan" }, { status: 401 });
    }

    const url = `${process.env.API}/sprint/detail/${sprintId}`;
    const response = await axios.get(url, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return NextResponse.json(
      { status: "success", data: response.data },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("GET Sprint Error:", error.response?.data || error.message);
    return NextResponse.json(
      { status: "error", message: error.response?.data?.message || error.message },
      { status: 500 }
    );
  }
}

// ======================================================
// UPDATE SPRINT
// ======================================================
export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sprintId } = await context.params;
    const body = await req.json();

    // =========================
    // Ambil & validasi token
    // =========================
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Silakan login terlebih dahulu" },
        { status: 401 }
      );
    }

    // =========================
    // Decode JWT
    // =========================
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

    // =========================
    // Normalize dates
    // =========================
    const normalizeDate = (d: any) => {
      if (!d) return null;
      const dt = new Date(d);
      return isNaN(dt.getTime()) ? null : dt.toISOString();
    };

    // =========================
    // Prepare body untuk backend
    // =========================
    const updateBody = {
      name: body.name,
      goal: body.goal,
      description: body.description,
      startDate: normalizeDate(body.startDate),
      endDate: normalizeDate(body.endDate),
      status: body.status,
      storyPoints: Number(body.storyPoints || 0),
      progress: Number(body.progress || 0),
      companyId,
    };

    console.log("=== UPDATE SPRINT ===");
    console.log("sprintId:", sprintId);
    console.log("body:", updateBody);
    console.log("=====================");

    // =========================
    // Kirim ke backend
    // =========================
    const url = `${process.env.API}/sprint/${sprintId}`;
    const response = await axios.put(url, updateBody, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    return NextResponse.json(
      { status: "success", data: response.data },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("PUT Sprint Error:", error.response?.data || error.message);
    return NextResponse.json(
      { status: "error", message: error.response?.data?.message || error.message },
      { status: 500 }
    );
  }
}

// ======================================================
// DELETE SPRINT
// ======================================================
export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sprintId } = await context.params;

    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token)
      return NextResponse.json({ message: "Token tidak ditemukan" }, { status: 401 });

    const url = `${process.env.API}/sprint/${sprintId}`;
    const response = await axios.delete(url, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return NextResponse.json(
      { status: "success", data: response.data },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("DELETE Sprint Error:", error.response?.data || error.message);
    return NextResponse.json(
      { status: "error", message: error.response?.data?.message || error.message },
      { status: 500 }
    );
  }
}
