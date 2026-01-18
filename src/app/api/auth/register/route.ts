import { successResponse, errorResponse } from "@/lib/apiRespons";
import axios from "axios";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { firstName, lastName, email, password, companyName } = body;

    // Validasi field kosong dengan pesan spesifik
    if (!firstName) {
      return errorResponse("Nama depan tidak boleh kosong!", 400);
    }
    if (!lastName) {
      return errorResponse("Nama belakang tidak boleh kosong!", 400);
    }
    if (!email) {
      return errorResponse("Email tidak boleh kosong!", 400);
    }
    if (!password) {
      return errorResponse("Password tidak boleh kosong!", 400);
    }
    if (!companyName) {
      return errorResponse("Nama perusahaan tidak boleh kosong!", 400);
    }

    // Validasi format email sederhana
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return errorResponse("Format email tidak valid!", 400);
    }

    // Validasi panjang password
    if (password.length < 6) {
      return errorResponse("Password minimal 6 karakter!", 400);
    }

    const register = await axios.post(
      `${process.env.API}/auth/register`,
      { firstName, lastName, email, password, companyName },
      { timeout: 15000 } // 15 detik timeout
    );

    const dataUser = register.data?.data;

    if (!dataUser) {
      return errorResponse("Response backend tidak sesuai", 500);
    }

    const responseRegister = {
      id: dataUser.id,
      firstName: dataUser.firstName,
      lastName: dataUser.lastName,
      email: dataUser.email,
      role: dataUser?.role,
      companyName: dataUser?.companyName,
      verificationEmailToken: dataUser.verificationEmailToken,
    };

    return successResponse(
      { message: "Register Berhasil!", data: responseRegister },
      200
    );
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

    if (status === 409) {
      message = "Email sudah terdaftar. Gunakan email lain atau login.";
    } else if (status === 400) {
      message = error?.response?.data?.message || "Data yang dimasukkan tidak valid.";
    } else if (status === 422) {
      message = "Format data tidak sesuai. Periksa kembali input Anda.";
    } else if (status === 429) {
      message = "Terlalu banyak percobaan. Silakan coba lagi nanti.";
    }

    return errorResponse(message, status);
  }
}
