"use client";

import * as React from "react";
import { Suspense } from "react";
import Image from "next/image";
import { useSearchParams, useRouter } from "next/navigation";
import axios, { AxiosError } from "axios";
import { toast } from "sonner";
import CountdownTimer from "./time/CountdownTimer";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator,
} from "@/components/ui/input-otp";

/* =========================
   CLIENT COMPONENT (LOGIC)
========================= */
function VerificationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [otp, setOtp] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [expired, setExpired] = React.useState(false);

  // Validasi token saat mount
  React.useEffect(() => {
    if (!token) {
      toast.error("Token verifikasi tidak ditemukan");
      router.replace("/authentication/sign-up");
    }
  }, [token, router]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (otp.length !== 6) {
      toast.info("Masukkan 6 digit kode OTP");
      return;
    }

    if (!token) {
      toast.error("Token tidak valid");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `/api/auth/verification/${token}`,
        { otp }
      );

      toast.success(
        response.data?.message || "Email berhasil diverifikasi"
      );

      router.push("/authentication/sign-in");
    } catch (error: unknown) {
      const err = error as AxiosError<{ message?: string }>;

      toast.error(
        err.response?.data?.message || "Terjadi kesalahan saat verifikasi"
      );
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
              src="/images/lock-screen.jpg"
              alt="Verification"
              className="rounded-[25px]"
              width={646}
              height={804}
              priority
            />
          </div>

          {/* Right Content */}
          <div className="order-1 lg:order-2 xl:ltr:pl-[90px] 2xl:ltr:pl-[120px]">
            <h1 className="font-bold text-3xl">Nexola</h1>

            <div className="my-[25px]">
              <h2 className="font-semibold text-2xl mb-[10px]">
                Enter Verification Code
              </h2>
              <p className="font-medium text-[#445164] dark:text-gray-400">
                We have sent a 6-digit verification code to your email.
              </p>

              <CountdownTimer
                initialMinutes={5}
                onExpire={() => setExpired(true)}
              />
            </div>

            {/* OTP Form */}
            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-5 justify-center items-center"
            >
              <InputOTP
                value={otp}
                onChange={setOtp}
                maxLength={6}
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                </InputOTPGroup>

                <InputOTPSeparator />

                <InputOTPGroup>
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>

              <button
                type="submit"
                disabled={!token || otp.length !== 6 || loading}
                className="w-full py-3 bg-primary-500 text-white rounded-md disabled:opacity-50 hover:bg-primary-400 transition-all"
              >
                {loading ? "Verifying..." : "Verify Code"}
              </button>
            </form>

            {expired && (
              <p className="mt-4 text-center">
                Tidak mendapatkan kode?{" "}
                <a
                  href="/authentication/resend-code"
                  className="text-blue-500 hover:underline"
                >
                  Resend Code
                </a>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================
   SUSPENSE WRAPPER (WAJIB)
========================= */
export default function VerificationPage() {
  return (
    <Suspense fallback={<div className="text-center py-20">Loading...</div>}>
      <VerificationForm />
    </Suspense>
  );
}
