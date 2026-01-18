import { NextResponse } from "next/server";
import axios from "axios";
import { cookies } from "next/headers";

// ===== GET ROLE BY ID =====
export async function GET(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    const { id: roleId } = context.params;

    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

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

    const res = await axios.get(`${process.env.API}/roles/${roleId}/${companyId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      withCredentials: true,
    });

    return NextResponse.json({
      success: true,
      data: res.data,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.response?.data?.message || "Gagal mengambil role.",
      },
      { status: error.response?.status || 500 }
    );
  }
}

// ===== DELETE ROLE =====
export async function DELETE(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    const { id: roleId } = context.params;

    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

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

    const res = await axios.delete(
      `${process.env.API}/roles/${roleId}/${companyId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        withCredentials: true,
      }
    );

    return NextResponse.json({
      success: true,
      message: "Role berhasil dihapus",
      data: res.data,
    });

  } catch (error: any) {

    return NextResponse.json(
      {
        success: false,
        message:
          error.response?.data?.message || "Gagal menghapus role.",
      },
      { status: error.response?.status || 500 }
    );
  }
}

// ===== PUT (EDIT/UPDATE ROLE) =====
export async function PUT(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    const { id: roleId } = context.params;
    const body = await req.json();

    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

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

    // ===== Update role =====
    const res = await axios.put(
      `${process.env.API}/roles/${roleId}/${companyId}`,
      body,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        withCredentials: true,
      }
    );

    return NextResponse.json({
      success: true,
      message: "Role berhasil diperbarui",
      data: res.data,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.response?.data?.message || "Gagal memperbarui role.",
      },
      { status: error.response?.status || 500 }
    );
  }
}
