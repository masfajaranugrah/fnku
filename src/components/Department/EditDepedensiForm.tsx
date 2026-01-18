"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";
interface EditDepedensiFormProps {
  departementId: string;
}

const EditDepedensiForm: React.FC<EditDepedensiFormProps> = ({ departementId }) => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [denied, setDenied] = useState(false);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    companyId: "",
    departementId: departementId,
  });

  // HANDLE INPUT
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // LOAD PERMISSION + COMPANY ID + DATA EXISTING
  useEffect(() => {
    const loadAccessAndData = async () => {
      try {
        const aksesRes = await axios.get("/api/akses");
        const userPermissions =
          aksesRes?.data?.paketData?.data?.permissions ?? [];
        setPermissions(userPermissions);

        const companyId = aksesRes?.data?.user?.companyId ?? "";

        if (!userPermissions.includes("EDIT_DEPARTMENT")) {
          setDenied(true);
          setInitialLoading(false);
          return;
        }

        setFormData((prev) => ({
          ...prev,
          companyId: companyId,
        }));

        // FETCH data depedensi by ID
        const res = await axios.get(`/api/department/${departementId}`);
        const data = res.data?.data?.data || res.data;
        setFormData((prev) => ({
          ...prev,
          name: data.name || "",
          description: data.description || "",
        }));
      } catch (err) {
        toast.error("Gagal memuat data depedensi");
      } finally {
        setInitialLoading(false);
      }
    };

    loadAccessAndData();
  }, [departementId]);

  // SUBMIT UPDATE DEPEDENSI
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (!formData.name || !formData.description) {
        toast.error("⚠️ Semua field wajib diisi!");
        setLoading(false);
        return;
      }

      await axios.put(`/api/department/${departementId}`, formData);

      toast.success("Department berhasil diperbarui!");
      // Redirect ke halaman department setelah 800ms
      setTimeout(() => {
        router.push("/department");
      }, 800);
    } catch (error) {
      toast.error("Terjadi kesalahan saat menyimpan data.");
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return <p className="text-center text-gray-500">Loading...</p>;
  }

  return (
    <div className="relative">
      <Toaster position="top-right" />

      {/* BLOCK ACCESS */}
      {denied && (
        <div className="absolute inset-0 z-20 flex items-center justify-center">
          <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm"></div>
          <div className="relative bg-white dark:bg-[#111b2f] p-10 rounded-2xl text-center max-w-md mx-auto shadow-2xl">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-100">
              <i className="material-symbols-outlined text-3xl">lock</i>
            </div>
            <h3 className="text-xl font-semibold mb-2 text-slate-900 dark:text-white">Akses Ditolak</h3>
            <p className="text-slate-600 dark:text-slate-300 mb-5 text-sm">
              Paket Anda tidak memiliki izin fitur ini. Silakan upgrade paket.
            </p>
            <a href="/langganan" className="px-5 py-2 bg-primary-600 text-white rounded-lg font-semibold shadow-sm hover:bg-primary-500 transition">Upgrade Paket</a>
          </div>
        </div>
      )}

      {/* FORM */}
      <div className="w-full  mx-auto px-4">
        <form onSubmit={handleSubmit}>
          <div className="trezo-card bg-white dark:bg-[#0c1427] p-8 md:p-10 rounded-2xl shadow-2xl shadow-slate-900/10 ring-1 ring-black/5 dark:ring-white/5 border border-slate-200 dark:border-[#1f2a44]">
            {/* Header */}
            <div className="mb-8 pb-6 border-b border-slate-200 dark:border-[#1f2a44]">
              <p className="text-sm font-semibold uppercase tracking-wide text-primary-600 dark:text-primary-200 mb-1">Departemen</p>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
                Edit Departemen
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Perbarui nama dan deskripsi departemen
              </p>
            </div>

            <div className="grid gap-6 md:gap-8">
              {/* NAME */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Contoh: Engineering, Marketing, HR"
                  className="w-full border border-slate-200 dark:border-[#1f2a44] rounded-xl px-5 h-14 bg-slate-50 dark:bg-[#111b2f] text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-primary-500 focus:bg-white dark:focus:bg-[#0f172a] focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-500/20 outline-none transition"
                />
              </div>

              {/* DESCRIPTION */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Description <span className="text-rose-500">*</span>
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={5}
                  placeholder="Jelaskan fungsi departemen ini..."
                  className="w-full border border-slate-200 dark:border-[#1f2a44] rounded-xl px-5 py-4 bg-slate-50 dark:bg-[#111b2f] text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-primary-500 focus:bg-white dark:focus:bg-[#0f172a] focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-500/20 outline-none transition resize-none"
                />
              </div>

              <input type="hidden" name="companyId" value={formData.companyId} />
              <input type="hidden" name="departementId" value={formData.departementId} />

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="flex-1 sm:flex-none px-6 py-4 rounded-xl border border-slate-200 dark:border-[#1f2a44] text-slate-700 dark:text-slate-200 font-semibold hover:bg-slate-100 dark:hover:bg-[#132037] transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-primary-600 hover:bg-primary-500 text-white py-4 px-8 rounded-xl font-semibold shadow-lg shadow-primary-500/25 hover:-translate-y-[1px] transition disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <i className="material-symbols-outlined animate-spin text-lg">autorenew</i>
                      Updating...
                    </span>
                  ) : (
                    "Update Departemen"
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditDepedensiForm;
