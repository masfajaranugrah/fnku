"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import axios, { AxiosError } from "axios";
import { toast } from "sonner";

export default function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [token, setToken] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  /* ======================
     GET TOKEN SAFELY
  ====================== */
  useEffect(() => {
    const t = searchParams.get("token");

    if (!t) {
      toast.error(
        "Token reset password tidak ditemukan. Silakan request ulang."
      );
      router.replace("/authentication/forgot-password");
      return;
    }

    setToken(t);
  }, [searchParams, router]);

  /* ======================
     SUBMIT HANDLER
  ====================== */
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!token) return;

    if (newPassword !== confirmPassword) {
      toast.error("Password dan konfirmasi tidak sama");
      return;
    }

    try {
      setLoading(true);

      await axios.post("/api/auth/reset/password", {
        token,
        newPassword,
        confirmPassword,
      });

      toast.success("Password berhasil diubah");

      sessionStorage.removeItem("userId");

      setTimeout(() => {
        router.push("/authentication/sign-in");
      }, 1500);
    } catch (error: unknown) {
      const err = error as AxiosError<{ message?: string }>;

      toast.error(
        err.response?.data?.message || "Reset password gagal"
      );
    } finally {
      setLoading(false);
    }
  };

  /* ======================
     UI
  ====================== */
  return (
    <div className="auth-main-content bg-white dark:bg-[#0a0e19] py-[60px] md:py-[80px] lg:py-[135px]">
      <div className="mx-auto px-[12.5px] md:max-w-[720px] lg:max-w-[960px] xl:max-w-[1255px]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-[25px] items-center">
          {/* Image */}
          <div className="rounded-[25px] order-2 lg:order-1">
            <Image
              src="/images/reset-password.jpg"
              alt="Reset Password"
              className="rounded-[25px]"
              width={646}
              height={804}
              priority
            />
          </div>

          {/* Form */}
          <div className="order-1 lg:order-2 xl:ltr:pl-[90px] 2xl:ltr:pl-[120px]">
            <h1 className="font-bold text-3xl mb-4">HelloKPI</h1>

            <h2 className="font-semibold text-2xl mb-2">
              Reset Password
            </h2>
            <p className="text-[#445164] dark:text-gray-400 mb-6">
              Masukkan password baru dan konfirmasi ulang.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block font-medium mb-2">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  className="w-full h-[55px] px-4 rounded-md border"
                />
              </div>

              <div className="mb-4">
                <label className="block font-medium mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full h-[55px] px-4 rounded-md border"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-primary-500 text-white rounded-md hover:bg-primary-400 disabled:opacity-50"
              >
                {loading ? "Processing..." : "Send New Password"}
              </button>
            </form>

            <p className="mt-5">
              Back to{" "}
              <Link
                href="/authentication/sign-in"
                className="text-primary-500 font-semibold hover:underline"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

