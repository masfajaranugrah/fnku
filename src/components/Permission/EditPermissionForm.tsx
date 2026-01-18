"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";

interface EditPermissionFormProps {
  permissionId: string;
}

interface PermissionData {
  name: string;
  description: string;
}

const EditPermissionForm: React.FC<EditPermissionFormProps> = ({ permissionId }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [denied, setDenied] = useState(false);
  const [permissions, setPermissions] = useState<string[]>([]);

  const [formData, setFormData] = useState<PermissionData>({
    name: "",
    description: "",
  });

  // ======================================================
  // LOAD DATA
  // ======================================================
  useEffect(() => {
    if (!permissionId) return;

    const loadData = async () => {
      try {
        setLoadingData(true);

        // Check user permission
        const aksesRes = await axios.get("/api/akses", { withCredentials: true });
        const userPermissions = aksesRes?.data?.paketData?.data?.permissions ?? [];
        setPermissions(userPermissions);

        if (!userPermissions.includes("EDIT_PERMISSION")) {
          setDenied(true);
          return;
        }

        // Fetch permission by ID
        const res = await axios.get(`/api/permission/${permissionId}`, {
          withCredentials: true,
        });
        const p = res.data?.data || res.data;
        setFormData({
          name: p?.name || "",
          description: p?.description || "",
        });
      } catch (err) {
        toast.error("Gagal memuat data permission");
      } finally {
        setLoadingData(false);
      }
    };

    loadData();
  }, [permissionId]);

  // ======================================================
  // HANDLE CHANGE
  // ======================================================
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ======================================================
  // HANDLE SUBMIT
  // ======================================================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!formData.name || !formData.description) {
        toast.error("Nama dan deskripsi wajib diisi!");
        setLoading(false);
        return;
      }

      const res = await axios.put(`/api/permission/${permissionId}`, formData, {
        withCredentials: true,
      });

      if (res.data.success === false) {
        toast.error(res.data.message || "Gagal update permission");
      } else {
        toast.success("Permission berhasil diperbarui!");
        setTimeout(() => router.push("/permission"), 800);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Terjadi kesalahan saat update");
    } finally {
      setLoading(false);
    }
  };

  // ======================================================
  // RENDER
  // ======================================================
  if (denied) {
    return (
      <div className="p-10 text-center bg-white dark:bg-[#0c1427] rounded-xl shadow-md">
        <i className="material-symbols-outlined text-6xl mb-4 text-red-500">lock</i>
        <h3 className="text-xl font-semibold">Akses Ditolak</h3>
        <p className="text-gray-500">Tidak ada izin EDIT_PERMISSION</p>
      </div>
    );
  }

  if (loadingData) {
    return (
      <div className="p-10 text-center bg-white dark:bg-[#0c1427] rounded-xl shadow-md animate-pulse">
        <p className="text-gray-600 dark:text-gray-300">Loading data permission...</p>
      </div>
    );
  }

  return (
    <>
      <Toaster position="top-right" />

      <div className="w-full mx-auto px-4">
        <form onSubmit={handleSubmit}>
          <div className="trezo-card bg-white dark:bg-[#0c1427] p-8 md:p-10 rounded-2xl shadow-2xl shadow-slate-900/10 ring-1 ring-black/5 dark:ring-white/5 border border-slate-200 dark:border-[#1f2a44]">
            {/* Header */}
            <div className="mb-8 pb-6 border-b border-slate-200 dark:border-[#1f2a44]">
              <p className="text-sm font-semibold uppercase tracking-wide text-primary-600 dark:text-primary-200 mb-1">Permission</p>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
                Edit Permission
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Perbarui nama dan deskripsi permission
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
                  placeholder="Contoh: GET_MEMBER"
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
                  onChange={handleChange}
                  rows={5}
                  placeholder="Jelaskan fungsi permission ini..."
                  className="w-full border border-slate-200 dark:border-[#1f2a44] rounded-xl px-5 py-4 bg-slate-50 dark:bg-[#111b2f] text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-primary-500 focus:bg-white dark:focus:bg-[#0f172a] focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-500/20 outline-none transition resize-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => router.push("/permission")}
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
                    "Update Permission"
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </>
  );
};

export default EditPermissionForm;
