"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import axios from "axios";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function ResendCode() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");

  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!isValidEmail(email)) {
      toast.error("Email tidak valid");
      return;
    }

    setLoading(true);

    try {
      const { data } = await axios.post("/api/auth/resendcode", { email });

      if (data.userId) {
        sessionStorage.setItem("userId", data.userId);
      }

      toast.success("Token berhasil dikirim ke email Anda");

      // Redirect ke halaman verifikasi jika perlu
      // router.push("/authentication/verification");
    } catch (error: any) {
      const msg = error.response?.data?.error || error.message || "Terjadi kesalahan";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-main-content bg-white dark:bg-[#0a0e19] py-[60px] md:py-[80px] lg:py-[135px]">
      <div className="mx-auto px-[12.5px] md:max-w-[720px] lg:max-w-[960px] xl:max-w-[1255px]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-[25px] items-center">
          {/* Left Image */}
          <div className="rounded-[25px] order-2 lg:order-1">
            <Image
              src="/images/forgot-password.jpg"
              alt="forgot-password-image"
              className="rounded-[25px]"
              width={646}
              height={804}
            />
          </div>

          {/* Right Content */}
          <div className="order-1 lg:order-2 xl:ltr:pl-[90px] 2xl:ltr:pl-[120px]">
            <h1 className="font-bold text-3xl">Nexora</h1>

            <div className="my-[25px]">
              <h2 className="font-semibold text-2xl mb-[10px]">Resend Code Verifikasi?</h2>
              <p className="font-medium text-[#445164] dark:text-gray-400">
                Masukkan alamat email yang Anda gunakan untuk mendaftar, dan kami akan mengirim ulang kode verifikasi ke email Anda.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-[15px]">
                <label className="mb-[10px] block text-black dark:text-white font-medium">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-[55px] rounded-md text-black dark:text-white border border-gray-200 dark:border-[#172036] bg-white dark:bg-[#0c1427] px-[17px] block w-full outline-0 transition-all placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:border-primary-500"
                  placeholder="example@nexora.com"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="md:text-md block w-full text-center transition-all rounded-md font-medium mt-[20px] py-[12px] px-[25px] text-white bg-primary-500 hover:bg-primary-400 disabled:opacity-50"
              >
                <span className="flex items-center justify-center gap-[5px]">
                  <i className="material-symbols-outlined">autorenew</i>
                  {loading ? "Processing..." : "Resend Code"}
                </span>
              </button>
            </form>

            <p className="mt-[15px] md:mt-[20px]">
              Kembali ke{" "}
              <Link
                href="/authentication/sign-in/"
                className="text-primary-500 transition-all font-semibold hover:underline"
              >
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
