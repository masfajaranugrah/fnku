import { NextResponse } from "next/server";
import axios from "axios";
import { cookies } from "next/headers";

async function getTokenAndCompanyId() {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;

  if (!token) {
    return { error: NextResponse.json({ message: "Token tidak ditemukan." }, { status: 401 }) };
  }

  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(Buffer.from(base64, "base64").toString());
    const companyId = payload.companyId || payload.company_id;

    if (!companyId) {
      return { error: NextResponse.json({ message: "Perusahaan tidak ditemukan pada token." }, { status: 400 }) };
    }

    return { token, companyId };
  } catch (err) {
    return { error: NextResponse.json({ message: "Token tidak valid." }, { status: 400 }) };
  }
}

// GET by ID
export async function GET(
  req: Request,
  context: { params: { id: string } }
) {
  const { token, companyId, error } = await getTokenAndCompanyId();
  if (error) return error;
    const params = await context.params;
const id = params.id;

  try {
    const res = await axios.get(`${process.env.API}/permission/${companyId}/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return NextResponse.json(res.data);
  } catch (err: any) {
    return NextResponse.json({ error: err.response?.data || err.message }, { status: 500 });
  }
}

// DELETE
export async function DELETE(
  req: Request,
  context: { params: { id: string } }
) {  
  
   const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;  

   const params = await context.params;
const id = params.id;
    if (!token) {
      return NextResponse.json(
        { message: "Silakan login terlebih dahulu" },
        { status: 401 }
      );
    }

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
  try {
    const res = await axios.delete(`${process.env.API}/permission/${companyId}/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return NextResponse.json({ success: true, data: res.data, message: "Permission deleted!" });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.response?.data || err.message }, { status: 500 });
  }
}

// PUT (update)
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const { token, companyId, error } = await getTokenAndCompanyId();
  if (error) return error;

  const { id } = params;
  const body = await req.json();

  try {
    const res = await axios.put(`${process.env.API}/permission/${companyId}/${id}`, body, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return NextResponse.json({ success: true, data: res.data, message: "Permission updated!" });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.response?.data || err.message }, { status: 500 });
  }
}


