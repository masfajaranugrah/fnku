"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";
import Flatpickr from "react-flatpickr";
import "flatpickr/dist/themes/material_green.css"; // flatpickr style

const AddSprint: React.FC = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [denied, setDenied] = useState(false);
  const [permissions, setPermissions] = useState<string[]>([]);

  const [form, setForm] = useState({
    name: "",
    goal: "",
    description: "",
    startDate: "",
    endDate: "",
    status: "PLANNED",
    storyPoints: 0,
    progress: 0,
    companyId: "",
  });

  // HANDLE INPUT
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // HANDLE DATE CHANGE
  const handleStartDateChange = (date: Date[]) => {
    setForm((prev) => ({ ...prev, startDate: date[0]?.toISOString() || "" }));
  };

  const handleEndDateChange = (date: Date[]) => {
    setForm((prev) => ({ ...prev, endDate: date[0]?.toISOString() || "" }));
  };

  // LOAD PERMISSIONS + COMPANY ID
  useEffect(() => {
    const loadAccess = async () => {
      try {
        const res = await axios.get("/api/akses");
        const userPermissions = res?.data?.paketData?.data?.permissions ?? [];
        setPermissions(userPermissions);

        const companyId = res?.data?.user?.companyId ?? "";
        setForm((prev) => ({ ...prev, companyId }));

        if (!userPermissions.includes("POST_SPRINT")) {
          setDenied(true);
        }
      } catch (err) {
      }
    };

    loadAccess();
  }, []);

  // SUBMIT SPRINT
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!form.name || !form.startDate || !form.endDate) {
        toast.error("⚠️ Nama, Tanggal Mulai, dan Tanggal Selesai wajib diisi!");
        setLoading(false);
        return;
      }

      await axios.post("/api/sprint", {
        ...form,
        storyPoints: Number(form.storyPoints),
        progress: Number(form.progress),
      });

      toast.success("Sprint berhasil dibuat!");

      // reset form
      setForm((prev) => ({
        name: "",
        goal: "",
        description: "",
        startDate: "",
        endDate: "",
        status: "PLANNED",
        storyPoints: 0,
        progress: 0,
        companyId: prev.companyId,
      }));

      setTimeout(() => {
        router.push("/sprint"); // redirect ke daftar sprint
      }, 800);
    } catch (err: any) {
      // Handle validation errors dari backend
      const errorData = err.response?.data;

      if (errorData?.details?.errors && Array.isArray(errorData.details.errors)) {
        // Tampilkan setiap error validasi
        errorData.details.errors.forEach((e: any) => {
          toast.error(`⚠️ ${e.field}: ${e.message}`);
        });
      } else if (errorData?.details?.message) {
        toast.error(`❌ ${errorData.details.message}`);
      } else if (errorData?.message) {
        toast.error(`❌ ${errorData.message}`);
      } else {
        toast.error("❌ Gagal membuat sprint");
      }
    } finally {
      setLoading(false);
    }
  };

  if (denied) {
    return (
      <div className="absolute inset-0 z-20 flex items-center justify-center">
        <div className="absolute inset-0 backdrop-blur-sm"></div>

        <div className="relative p-10 rounded-md text-center max-w-md mx-auto">
          <i className="material-symbols-outlined text-5xl text-gray-700 dark:text-gray-300 mb-4">
            lock
          </i>

          <h3 className="text-xl font-semibold mb-2 text-gray-800 dark:text-gray-100">
            Akses Ditolak
          </h3>

          <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm">
            Paket Anda tidak memiliki izin fitur ini. Silakan tingkatkan paket.
          </p>

          <button className="px-5 py-2 bg-primary-500 text-white rounded hover:bg-primary-600 transition">
            Tingkatkan Paket
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <Toaster position="top-right" />

      <form onSubmit={handleSubmit}>
        <div className="mx-auto bg-white dark:bg-[#0c1427] rounded-2xl shadow-sm border border-slate-100 dark:border-[#1f2a44] overflow-hidden">
          {/* Header */}
          <div className="px-8 py-6 border-b border-slate-100 dark:border-[#1f2a44] bg-gradient-to-r from-slate-50 to-white dark:from-[#0c1427] dark:to-[#111c32]">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Buat Sprint</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Isi informasi sprint baru untuk tim Anda</p>
          </div>

          <div className="p-8 space-y-6">
            <div>
              <label className="block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                Nama Sprint <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Masukkan nama sprint"
                className="w-full px-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                Tujuan
              </label>
              <input
                type="text"
                name="goal"
                value={form.goal}
                onChange={handleChange}
                placeholder="Tujuan yang ingin dicapai"
                className="w-full px-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                Deskripsi
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Deskripsi detail sprint"
                rows={4}
                className="w-full px-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all resize-none"
              />
            </div>

            {/* Tanggal Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Tanggal Mulai */}
              <div>
                <label className="block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Tanggal Mulai <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <i className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">event</i>
                  <Flatpickr
                    data-enable-time={false}
                    value={form.startDate ? new Date(form.startDate) : ""}
                    onChange={handleStartDateChange}
                    options={{ dateFormat: "Y-m-d" }}
                    className="w-full pl-11 pr-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                    placeholder="Pilih tanggal mulai"
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Gunakan tanggal realistis agar burndown akurat.</p>
              </div>

              {/* Tanggal Selesai */}
              <div>
                <label className="block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Tanggal Selesai <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <i className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">event_upcoming</i>
                  <Flatpickr
                    data-enable-time={false}
                    value={form.endDate ? new Date(form.endDate) : ""}
                    onChange={handleEndDateChange}
                    options={{ dateFormat: "Y-m-d" }}
                    className="w-full pl-11 pr-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                    placeholder="Pilih tanggal selesai"
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Pastikan selesai ≥ mulai.</p>
              </div>
            </div>

            <div>
              <label className="block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                Status
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full px-4 py-3 text-base font-semibold border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
              >
                <option value="PLANNED">📋 Direncanakan</option>
                <option value="IN_PROGRESS">🚀 Sedang Berjalan</option>
                <option value="DONE">✅ Selesai</option>
              </select>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Status sebaiknya mengikuti seremonial tim (planning, in progress, review).</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Story Points
                </label>
                <input
                  type="number"
                  name="storyPoints"
                  value={form.storyPoints}
                  onChange={(e) => setForm({ ...form, storyPoints: Number(e.target.value || 0) })}
                  min="0"
                  className="w-full px-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                />
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Best practice: poin ditentukan manual via estimasi tim (planning poker).</p>
              </div>

              <div>
                <label className="block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Progress (%)
                </label>
                <div className="space-y-3">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    value={form.progress}
                    onChange={(e) => setForm({ ...form, progress: Number(e.target.value) })}
                    className="w-full accent-primary-500"
                  />
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      name="progress"
                      value={form.progress}
                      onChange={(e) => setForm({ ...form, progress: Math.min(100, Math.max(0, Number(e.target.value || 0))) })}
                      min="0"
                      max="100"
                      className="w-24 px-3 py-2 border border-slate-200 dark:border-[#1f2a44] rounded-lg bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                    />
                    <span className="text-sm text-slate-500 dark:text-slate-400">Manual untuk sekarang; idealnya otomatis dari tugas/issue tracking.</span>
                  </div>
                </div>
              </div>
            </div>

            <input type="hidden" name="companyId" value={form.companyId} />
          </div>

          {/* Footer Buttons */}
          <div className="px-8 py-6 border-t border-slate-100 dark:border-[#1f2a44] bg-slate-50 dark:bg-[#0a1122] flex justify-end gap-3">
            <button
              type="button"
              onClick={() => router.push("/sprint")}
              className="px-6 py-2.5 border border-slate-300 dark:border-[#1f2a44] text-slate-700 dark:text-slate-300 rounded-xl font-medium hover:bg-slate-100 dark:hover:bg-[#1f2a44] transition-all"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-medium shadow-lg shadow-primary-500/30 hover:shadow-xl hover:shadow-primary-500/40 hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <i className="material-symbols-outlined animate-spin text-lg">autorenew</i>
                  Menyimpan...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <i className="material-symbols-outlined text-lg">save</i>
                  Simpan Sprint
                </span>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AddSprint;
