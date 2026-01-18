import { successResponse, errorResponse } from "@/lib/apiRespons";
import axios from "axios";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email } = body;

    // Validasi email kosong
    if (!email) {
      return errorResponse("Email tidak boleh kosong!", 400);
    }

    // Validasi format email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return errorResponse("Format email tidak valid!", 400);
    }

    const res = await axios.post(
      `${process.env.API}/auth/request-password`,
      { email },
      { timeout: 15000 } // 15 detik timeout
    );

    const token = res.data?.token;
    return successResponse({ message: "Link reset password telah dikirim ke email Anda.", token }, 200);

  } catch (error: any) {
    // Handle timeout error
    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      return errorResponse("Koneksi timeout. Server terlalu lama merespon, coba lagi.", 408);
    }

    // Handle connection error
    if (error.code === 'ECONNRESET' || error.code === 'ENOTFOUND') {
      return errorResponse("Gagal terhubung ke server. Periksa koneksi internet Anda.", 503);
    }

    const status = error?.response?.status || 500;

    // Custom error messages
    let message = "Terjadi kesalahan pada server. Silakan coba lagi.";

    if (status === 404) {
      message = "Email tidak terdaftar. Pastikan email yang Anda masukkan benar.";
    } else if (status === 400) {
      message = error?.response?.data?.message || "Data yang dimasukkan tidak valid.";
    } else if (status === 429) {
      message = "Terlalu banyak permintaan. Silakan coba lagi nanti.";
    }

    return errorResponse(message, status);
  }
}
