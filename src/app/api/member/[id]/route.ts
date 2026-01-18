import { NextResponse } from "next/server";
import axios from "axios";
import { cookies } from "next/headers";

 
// ======================================================
// GET USER BY ID
// ======================================================
export async function GET(
  req: Request,
  context: { params: { id: string } }
) {
  try {
const params = await context.params;
const id = params.id;
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json({ message: "Token tidak ditemukan" }, { status: 401 });
    }

    // decode JWT untuk ambil companyId
    let payload: any;
    try {
      const base64Url = token.split(".")[1];
      if (!base64Url) throw new Error("Format JWT salah");

      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const decoded = Buffer.from(base64, "base64").toString("utf-8");
      payload = JSON.parse(decoded);
    } catch {
      return NextResponse.json({ message: "Token tidak valid" }, { status: 401 });
    }

    const companyId = payload.companyId || payload.company_id;
    if (!companyId) {
      return NextResponse.json({ message: "companyId tidak ditemukan di token" }, { status: 400 });
    }

    const url = `${process.env.API}/admin/${id}/${companyId}`;
    const response = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });

    return NextResponse.json({ status: "success", data: response.data }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ status: "error", message: error.message }, { status: 500 });
  }
}

// ======================================================
// UPDATE USER
// ======================================================
export async function PUT(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    const params = await context.params;
const id = params.id;
    const body = await req.json();

    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) return NextResponse.json({ message: "Token tidak ditemukan" }, { status: 401 });

    // decode JWT untuk ambil companyId
    let payload: any;
    try {
      const base64Url = token.split(".")[1];
      if (!base64Url) throw new Error("Format JWT salah");

      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const decoded = Buffer.from(base64, "base64").toString("utf-8");
      payload = JSON.parse(decoded);
    } catch {
      return NextResponse.json({ message: "Token tidak valid" }, { status: 401 });
    }

    const companyId = payload.companyId || payload.company_id;
    if (!companyId) return NextResponse.json({ message: "companyId tidak ditemukan" }, { status: 400 });

    // validasi minimal
    if (!body.firstName || !body.roleId || !body.departmentId) {
      return NextResponse.json({ message: "Field firstName, roleId, departmentId wajib diisi" }, { status: 400 });
    }

    const url = `${process.env.API}/admin/${id}/${companyId}`;
    const response = await axios.put(url, body, { headers: { Authorization: `Bearer ${token}` } });

    return NextResponse.json({ status: "success", data: response.data }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ status: "error", message: error.message }, { status: 500 });
  }
}

// ======================================================
// DELETE USER
// ======================================================
export async function DELETE(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    const params = await context.params;
const id = params.id;

    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) return NextResponse.json({ message: "Token tidak ditemukan" }, { status: 401 });

    // decode JWT
    let payload: any;
    try {
      const base64Url = token.split(".")[1];
      if (!base64Url) throw new Error("Format JWT salah");

      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const decoded = Buffer.from(base64, "base64").toString("utf-8");
      payload = JSON.parse(decoded);
    } catch {
      return NextResponse.json({ message: "Token tidak valid" }, { status: 401 });
    }

    const companyId = payload.companyId || payload.company_id;
    if (!companyId) return NextResponse.json({ message: "companyId tidak ditemukan" }, { status: 400 });

    const url = `${process.env.API}/admin/${id}/${companyId}`;
    const response = await axios.delete(url, { headers: { Authorization: `Bearer ${token}` } });

    return NextResponse.json({ status: "success", data: response.data }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ status: "error", message: error.message }, { status: 500 });
  }
}
