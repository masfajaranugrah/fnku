import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import axios from "axios";

 
// ==========================
// GET STANDUP LIST
// ==========================
export async function GET() {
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
    const payload = JSON.parse(
      Buffer.from(token.split(".")[1], "base64").toString()
    );
    const companyId = payload.companyId;

    const res = await axios.get(`${process.env.API}/standup/${companyId}`, {
      headers: { Authorization: `Bearer ${token}` },
      withCredentials: true,
    });
    return NextResponse.json({
      success: true,
      data: Array.isArray(res.data) ? res.data : [],
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Gagal memuat standup", details: err.message },
      { status: 500 }
    );
  }
}

// ==========================
// POST CREATE STANDUP
// ==========================
export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Token tidak ditemukan." },
        { status: 401 }
      );
    }

    const body = await req.json();

    // Ambil data user (agar dapat userId & companyId)
    const userRes = await axios.get(`${process.env.API}/member/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const user = userRes.data.data;
    const userId = user.id;
    const companyId = user.companyId;

    // Payload final untuk dikirim ke backend
    const payload = {
      userId,
      sprintId: body.sprintId,
      yesterday: body.yesterday,
      today: body.today,
      blockers: body.blockers,
      date: body.date,
    };

    // Hit backend sesuai requirement-mu
    const createRes = await axios.post(
      `${process.env.API}/standup/${companyId}`,
      payload,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    return NextResponse.json({
      success: true,
      data: createRes.data.data,
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        error: "Gagal membuat standup",
        details: err.response?.data ?? err.message,
      },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { standupId, sprintId, yesterday, today, blockers, date } = body;

    if (!standupId) {
      return NextResponse.json(
        { message: "standupId wajib dikirim di body" },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Token tidak ditemukan" },
        { status: 401 }
      );
    }

    const companyId = JSON.parse(Buffer.from(token.split(".")[1], "base64").toString()).companyId;

    const payload = { yesterday, today, blockers, date };
    const res = await axios.put(
      `${process.env.API}/standup/${companyId}/${standupId}`,
      payload,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    return NextResponse.json({ success: true, data: res.data.data });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Gagal update standup", details: err.response?.data ?? err.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    // Ambil data dari body
    const body = await req.json();
    const { standupId } = body; // <-- ambil ID dari body

    if (!standupId) {
      return NextResponse.json({ message: "standupId wajib dikirim di body" }, { status: 400 });
    }

    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json({ message: "Token tidak ditemukan" }, { status: 401 });
    }

    // Decode JWT untuk ambil companyId
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64").toString());
    const companyId = payload.companyId;

    // DELETE request ke backend
    await axios.delete(`${process.env.API}/standup/${companyId}/${standupId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return NextResponse.json({ success: true, message: "Standup berhasil dihapus" });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Gagal menghapus standup", details: err.response?.data ?? err.message },
      { status: 500 }
    );
  }
}
 
