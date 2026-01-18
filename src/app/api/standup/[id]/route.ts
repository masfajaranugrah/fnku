import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import axios from "axios";

 
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;
    if (!token) return NextResponse.json({ message: "Token tidak ditemukan." }, { status: 401 });

    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64").toString());
    const companyId = payload.companyId;
    const standupId = params.id;

    const res = await axios.get(`${process.env.API}/standup/${companyId}/detail/${standupId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return NextResponse.json({ success: true, data: res.data.data });
  } catch (err: any) {
    return NextResponse.json({ error: "Gagal memuat standup", details: err.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;
    if (!token) return NextResponse.json({ message: "Token tidak ditemukan." }, { status: 401 });

    const payload = await req.json();
    const companyId = JSON.parse(Buffer.from(token.split(".")[1], "base64").toString()).companyId;
    const standupId = params.id;

    const res = await axios.put(`${process.env.API}/standup/${companyId}/${standupId}`, payload, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return NextResponse.json({ success: true, data: res.data.data });
  } catch (err: any) {
    return NextResponse.json({ error: "Gagal update standup", details: err.response?.data ?? err.message }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } } // <- destructure params
) {
  try {
    const standupId = params.id; // <-- ambil ID dari context.params

    const cookieStore = await cookies(); // <-- ini sudah async safe di App Router
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json({ message: "Token tidak ditemukan" }, { status: 401 });
    }

    // decode JWT untuk companyId
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64").toString());
    const companyId = payload.companyId;

    // DELETE ke backend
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
