"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "sonner";

export default function SignInForm() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const resData = await axios.post("/api/auth/login", form);

      if (resData.data?.user.status === true) {
        toast.success("Login berhasil");
        router.push("/dashboard");
      } else if (resData.data?.user.status === false) {
        toast.warning("Akun belum diverifikasi", {
          action: {
            label: "Verifikasi",
            onClick: () => router.push("/authentication/resend-code"),
          },
        });
      } else {
        toast.error(resData.data?.message || "Login gagal");
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        toast.warning(err.response?.data?.message || "Email atau password salah");
      } else {
        toast.warning("Terjadi kesalahan pada server");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-main-content flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12 dark:bg-[#0a0e19] md:px-8">
      <div className="w-full max-w-5xl rounded-[28px] border border-slate-200 bg-white shadow-2xl shadow-slate-900/5 ring-1 ring-black/5 dark:border-[#1f2a44] dark:bg-[#0f172a] dark:ring-white/5">
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="order-2 border-t border-slate-100 bg-gradient-to-br from-white via-white to-slate-50 px-6 py-8 dark:border-[#1f2a44] dark:from-[#0f172a] dark:via-[#0f172a] dark:to-[#111b2f] lg:order-1 lg:border-r lg:border-t-0 lg:px-10 lg:py-12">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-4 py-2 text-sm font-semibold text-primary-700 ring-1 ring-primary-100 dark:bg-[#132037] dark:text-primary-100 dark:ring-primary-500/20">
              <span className="h-2 w-2 rounded-full bg-primary-500" />
              Masuk ke HelloKPI
            </div>
            <div className="mt-4 space-y-2">
              <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">
                Selamat datang kembali
              </h1>
              <p className="text-base text-slate-600 dark:text-slate-300">
                Akses dashboard pelanggan dan lanjutkan pekerjaan Anda.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="example@hellokpi.my.id"
                  autoComplete="email"
                  disabled={loading}
                  className="h-[54px] w-full rounded-xl border border-slate-200 bg-white px-4 text-base text-slate-900 shadow-sm outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100 disabled:cursor-not-allowed disabled:bg-slate-50 dark:border-[#172036] dark:bg-[#0c1427] dark:text-white dark:focus:border-primary-400 dark:focus:ring-primary-500/20"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm font-semibold text-slate-700 dark:text-slate-200">
                  <span>Password</span>
                  <Link
                    href="/authentication/forgot-password"
                    className="text-primary-600 transition hover:text-primary-500 dark:text-primary-200"
                  >
                    Lupa password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Masukkan password"
                    autoComplete="current-password"
                    disabled={loading}
                    className="h-[54px] w-full rounded-xl border border-slate-200 bg-white px-4 pr-12 text-base text-slate-900 shadow-sm outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100 disabled:cursor-not-allowed disabled:bg-slate-50 dark:border-[#172036] dark:bg-[#0c1427] dark:text-white dark:focus:border-primary-400 dark:focus:ring-primary-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-3 flex items-center text-sm font-semibold text-slate-500 transition hover:text-primary-600 dark:text-slate-300 dark:hover:text-primary-200"
                    aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                  >
                    {showPassword ? "Sembunyikan" : "Lihat"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 px-4 py-[14px] text-base font-semibold text-white shadow-lg shadow-primary-500/30 transition hover:-translate-y-[1px] hover:bg-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 disabled:translate-y-0 disabled:bg-primary-400/70"
              >
                {loading ? "Memproses..." : "Masuk"}
              </button>
            </form>

            <p className="mt-6 text-sm text-slate-600 dark:text-slate-300">
              Belum punya akun?{" "}
              <Link
                href="/authentication/sign-up"
                className="font-semibold text-primary-600 transition hover:text-primary-500 dark:text-primary-200"
              >
                Registrasi
              </Link>
            </p>
          </div>

          <div className="order-1 hidden overflow-hidden bg-slate-100 lg:block">
            <div className="relative h-full min-h-[520px] w-full">
              <Image
                src="/images/sign-in.jpg"
                alt="sign-in-image"
                className="h-full w-full object-cover"
                width={646}
                height={804}
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-br from-primary-600/20 via-primary-600/10 to-transparent" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
