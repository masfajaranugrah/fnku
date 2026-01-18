"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "sonner";

export default function ForgotPasswordForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [email, setEmail] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const { data } = await axios.post("/api/auth/reset/req-reset", { email });

      if (data.token) {
        sessionStorage.setItem("resetToken", data.token);
      }
      toast.success("Token berhasil dikirim ke email Anda");
      } catch (error: any) {
      toast.error(error.response?.data?.message || "Token gagal dibuat");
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
            <h1 className="font-bold text-3xl">HelloKPI</h1>

            <div className="my-[25px]">
              <h2 className="font-semibold text-2xl mb-[10px]">Lupa password anda?</h2>
              
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-[15px]">
                <label className="mb-[10px] block text-black dark:text-white font-medium">
                  Email 
                </label>
                <input
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-[55px] rounded-md text-black dark:text-white border border-gray-200 dark:border-[#172036] bg-white dark:bg-[#0c1427] px-[17px] block w-full outline-0 transition-all placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:border-primary-500"
                  placeholder="example@hellokpi.my.id"
                />
              </div>

              {errorMsg && <p className="text-red-500 text-sm">{errorMsg}</p>}
              {successMsg && <p className="text-green-500 text-sm">{successMsg}</p>}

              <button
                type="submit"
                 disabled={loading}
                className="md:text-md block w-full text-center transition-all rounded-md font-medium mt-[20px] py-[12px] px-[25px] text-white bg-primary-500 hover:bg-primary-400 disabled:opacity-50"
              >
                <span className="flex items-center justify-center gap-[5px]">
                  <i className="material-symbols-outlined">autorenew</i>
                  {loading ? "Processing..." : "Reset Password"}
                </span>
              </button>
            </form>

            <p className="mt-[15px] md:mt-[20px]">
              Kembali ke {" "}
              <Link
                href="/authentication/sign-in"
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
