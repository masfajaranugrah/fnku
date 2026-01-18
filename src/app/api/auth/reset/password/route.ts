import { NextResponse } from "next/server";
import axios from "axios";
import { errorResponse, successResponse } from "@/lib/apiRespons";

export async function POST(req: Request) {
  try {
 
    const { newPassword, confirmPassword, token } = await req.json();

   
  if (!token) {
      return NextResponse.json(
        { message: "Token reset password tidak ditemukan" },
        { status: 400 }
      );
    }
    const response = await axios.post(`${process.env.API}/auth/reset-password/${token}`, {
      newPassword, confirmPassword 
    });
     return successResponse({message: "reset passsword berhasil", data: response.data?.message }, 200);
  } catch (err: any) {
     return NextResponse.json(
    {
      success: false,
      message: err.response?.data?.message || "Reset password gagal",
      error: err.response?.data || err.message,
    },
    { status: err.response?.status || 500 }
  );
  }
}
