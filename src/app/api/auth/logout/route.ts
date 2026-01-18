// app/api/auth/logout/route.ts
import { NextResponse } from "next/server";
import axios from "axios";

export async function POST() {
  try {
  
    await axios.post(`${process.env.API}/auth/logout`, {}, { withCredentials: true });

    const response = NextResponse.json({ message: "logout success" }, { status: 200 });

    response.cookies.set("accessToken", "", {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      path: "/",
      expires: new Date(0),
    });

    response.cookies.set("refreshToken", "", {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      path: "/",
      expires: new Date(0),
    });

    return response;
  } catch (error) {
    return NextResponse.json({ message: "logout failed" }, { status: 500 });
  }
}
