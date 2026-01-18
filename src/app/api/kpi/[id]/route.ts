import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import axios from "axios";

interface JwtPayload {
  companyId?: string;
  id?: string;
  userId?: string;
}

const decodeToken = async () => {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;
  if (!token) return { token: null, payload: {} as JwtPayload };

  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(Buffer.from(base64, "base64").toString());
    return { token, payload };
  } catch {
    return { token, payload: {} as JwtPayload };
  }
};

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { token, payload } = await decodeToken();
    if (!token) {
      return NextResponse.json({ message: "Token tidak ditemukan." }, { status: 401 });
    }

    const companyId = payload.companyId;
    const userId = payload.id || payload.userId;
    if (!companyId) {
      return NextResponse.json({ message: "companyId tidak ditemukan." }, { status: 400 });
    }

    const body = await req.json();

    const response = await axios.put(
      `${process.env.API}/kpi/${companyId}/${params.id}`,
      { ...body, updatedBy: userId },
      {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      }
    );

    return NextResponse.json(response.data);
  } catch (err: any) {
    return NextResponse.json(
      {
        error: "Gagal mengupdate KPI",
        details: err.response?.data ?? err.message,
      },
      { status: 500 }
    );
  }
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { token, payload } = await decodeToken();
    if (!token) {
      return NextResponse.json({ message: "Token tidak ditemukan." }, { status: 401 });
    }

    const companyId = payload.companyId;
    if (!companyId) {
      return NextResponse.json({ message: "companyId tidak ditemukan." }, { status: 400 });
    }

    const response = await axios.delete(`${process.env.API}/kpi/${companyId}/${params.id}` as string, {
      headers: { Authorization: `Bearer ${token}` },
      withCredentials: true,
    });

    return NextResponse.json(response.data ?? { success: true });
  } catch (err: any) {
    return NextResponse.json(
      {
        error: "Gagal menghapus KPI",
        details: err.response?.data ?? err.message,
      },
      { status: 500 }
    );
  }
}
