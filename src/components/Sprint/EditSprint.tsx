"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { useRouter, useParams } from "next/navigation";
import Flatpickr from "react-flatpickr";
import "flatpickr/dist/themes/material_blue.css";


interface EditSprint {
  sprintId: string;
}


const EditSprint: React.FC<EditSprint> = ({ sprintId }) => {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [denied, setDenied] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const [form, setForm] = useState({
    name: "",
    goal: "",
    description: "",
    startDate: undefined as Date | undefined,
    endDate: undefined as Date | undefined,
    status: "PLANNED",
    storyPoints: 0,
    progress: 0,
    companyId: "",
  });

  // INPUT HANDLER
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    if (name === "storyPoints" || name === "progress") {
      setForm({ ...form, [name]: Number(value || 0) });
      return;
    }
    setForm({ ...form, [name]: type === "number" ? Number(value || 0) : value });
  };

  // LOAD PERMISSION + SPRINT DATA
  useEffect(() => {
    const load = async () => {
      try {
        // Cek permission
        const aksesRes = await axios.get("/api/akses");
        const permissions = aksesRes?.data?.paketData?.data?.permissions ?? [];
        const companyId = aksesRes?.data?.user?.companyId ?? "";

        if (!permissions.includes("EDIT_SPRINT")) {
          setDenied(true);
          setPageLoading(false);
          return;
        }

        // Load detail sprint
        const res = await axios.get(`/api/sprint/${sprintId}`);
        const sprint = res?.data?.data;
        setForm({
          name: sprint.name,
          goal: sprint.goal || "",
          description: sprint.description || "",
          startDate: sprint.startDate ? new Date(sprint.startDate) : undefined,
          endDate: sprint.endDate ? new Date(sprint.endDate) : undefined,
          status: sprint.status,
          storyPoints: sprint.storyPoints || 0,
          progress: sprint.progress || 0,
          companyId,
        });

        setPageLoading(false);
      } catch (err) {
        toast.error("Gagal memuat data sprint!");
        setPageLoading(false);
      }
    };

    load();
  }, [sprintId]);

  // SUBMIT UPDATE
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name || !form.startDate || !form.endDate) {
      toast.error("Nama dan tanggal wajib diisi!");
      return;
    }

    setLoading(true);

    try {
      await axios.put(`/api/sprint/${sprintId}`, {
        ...form,
        startDate: form.startDate.toISOString(),
        endDate: form.endDate.toISOString(),
      });

      toast.success("Sprint berhasil diperbarui!");

      setTimeout(() => router.push("/sprint"), 800);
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
        toast.error("❌ Gagal memperbarui sprint");
      }
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return <p className="text-center text-gray-500">Memuat data...</p>;
  }

  if (denied) {
    return (
      <div className="p-10 text-center">
        <h2 className="text-xl font-semibold mb-3">Akses Ditolak</h2>
        <p>Paket Anda tidak memiliki izin untuk mengedit sprint.</p>
      </div>
    );
  }

  return (
    <div className="relative">
      <Toaster />

      <form onSubmit={handleSubmit}>
        <div className=" mx-auto bg-white dark:bg-[#0c1427] rounded-2xl shadow-sm border border-slate-100 dark:border-[#1f2a44] overflow-hidden">
          {/* Header */}
          <div className="px-8 py-6 border-b border-slate-100 dark:border-[#1f2a44] bg-gradient-to-r from-slate-50 to-white dark:from-[#0c1427] dark:to-[#111c32]">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Edit Sprint</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Perbarui informasi sprint</p>
          </div>

          <div className="p-8 space-y-6">
            {/* NAMA */}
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

            {/* GOAL */}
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

            {/* DESKRIPSI */}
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
              {/* START DATE */}
              <div>
                <label className="block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Tanggal Mulai <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <i className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">event</i>
                  <Flatpickr
                    value={form.startDate ?? undefined}
                    onChange={(dates) => setForm({ ...form, startDate: dates[0] })}
                    options={{ dateFormat: "d-m-Y" }}
                    className="w-full pl-11 pr-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                    placeholder="Pilih tanggal mulai"
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Gunakan tanggal realistis agar burndown akurat.</p>
              </div>

              {/* END DATE */}
              <div>
                <label className="block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Tanggal Selesai <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <i className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">event_upcoming</i>
                  <Flatpickr
                    value={form.endDate ?? undefined}
                    onChange={(dates) => setForm({ ...form, endDate: dates[0] })}
                    options={{ dateFormat: "d-m-Y" }}
                    className="w-full pl-11 pr-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                    placeholder="Pilih tanggal selesai"
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Pastikan selesai ≥ mulai.</p>
              </div>
            </div>

            {/* STATUS */}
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

            {/* Points Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* POINTS */}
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

              {/* PROGRESS */}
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

            <input type="hidden" value={form.companyId} />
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
                  Simpan Perubahan
                </span>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default EditSprint;
