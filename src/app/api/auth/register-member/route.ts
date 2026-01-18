import axios from "axios";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Token tidak ditemukan. Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    // Decode JWT (ambil payload)
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(Buffer.from(base64, "base64").toString());

    const companyId = payload.companyId || payload.company_id;

    if (!companyId) {
      return NextResponse.json(
        { message: "companyId tidak ditemukan di dalam token." },
        { status: 400 }
      );
    }

    const body = await req.json();


    // Kirim dengan format yang benar sesuai contoh backend
    const dataToSend = {
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      password: body.password,
      roleId: body.roleId,
      departmentId: body.departmentId,
    };


    const res = await axios.post(`${process.env.API}/auth/register-member/${companyId}`, dataToSend, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      withCredentials: true,
    });


    return NextResponse.json({
      success: true,
      data: res.data,
    });
  } catch (error: any) {
    // Tangkap error dari axios dengan lebih detail
    const responseData = error.response?.data;
    const statusCode = error.response?.status || 500;


    // Handle validation errors (biasanya dalam format array atau object)
    let errorMessage = "Gagal menambah member";

    if (responseData?.errors) {
      // Jika errors adalah array
      if (Array.isArray(responseData.errors)) {
        errorMessage = responseData.errors.map((e: any) => e.message || e.msg || e).join(", ");
      }
      // Jika errors adalah object dengan field names sebagai keys
      else if (typeof responseData.errors === 'object') {
        errorMessage = Object.values(responseData.errors).flat().join(", ");
      }
    } else if (responseData?.message) {
      errorMessage = responseData.message;
    } else if (responseData?.error) {
      errorMessage = responseData.error;
    }


    return NextResponse.json(
      { success: false, error: errorMessage, details: responseData?.errors },
      { status: statusCode }
    );
  }
}