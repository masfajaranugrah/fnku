import { NextResponse } from "next/server";
import { successResponse, errorResponse } from "@/lib/apiRespons";
import axios from "axios";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return errorResponse("Email dan password harus diisi!", 400);
    }

    const login = await axios.post(
      `${process.env.API}/auth/login`,
      { email, password },
      { timeout: 15000 } // 15 detik timeout
    );

    const response = login.data?.data;

    if (!response?.accessToken || !response?.refreshToken) {
      return errorResponse("Login gagal", 401);
    }

    // Cek apakah company di-banned (isActive = false)
    if (response.user?.company?.isActive === false) {
      return errorResponse("Mohon maaf, perusahaan Anda di-banned oleh admin", 403);
    }

    // buat response JSON success
    const res = successResponse({ message: "Login berhasil", user: response.user }, 200)

    // set cookies
    res.cookies.set("accessToken", response.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 15,
    });

    res.cookies.set("refreshToken", response.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (error: any) {
    // Handle timeout error
    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      return errorResponse("Koneksi timeout. Server terlalu lama merespon, coba lagi.", 408);
    }

    // Handle connection reset / network error
    if (error.code === 'ECONNRESET' || error.code === 'ENOTFOUND') {
      return errorResponse("Gagal terhubung ke server. Periksa koneksi internet Anda.", 503);
    }

    const status = error?.response?.status || 500;

    // Custom error messages berdasarkan status code
    let message = "Terjadi kesalahan pada server. Silakan coba lagi.";

    if (status === 401) {
      message = "Email atau password salah. Silakan periksa kembali.";
    } else if (status === 404) {
      message = "Akun dengan email tersebut tidak ditemukan.";
    } else if (status === 400) {
      message = "Email atau password tidak valid.";
    } else if (status === 429) {
      message = "Terlalu banyak percobaan login. Silakan coba lagi nanti.";
    } else if (status === 403) {
      message = "Akun Anda diblokir. Hubungi administrator.";
    }

    return errorResponse(message, status);
  }
}
