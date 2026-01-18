// app/api/auth/verification/[token]/route.ts
import { NextResponse } from "next/server";
import axios from "axios";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ token: string }> } 
) {
  try {
    const { token } = await params; 
    const body = await req.json(); 

    if (!token) {
      return NextResponse.json({ message: "Token wajib diisi" }, { status: 400 });
    }

    const response = await axios.post(
      `https://api.hellokpi.my.id/api/v1/auth/verification/${token}`,
      body
    );

    return NextResponse.json(
      { message: response.data?.message || "Verifikasi berhasil" },
      { status: 200 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { message: err.response?.data?.message || "Verifikasi gagal" },
      { status: err.response?.status || 500 }
    );
  }
}
