"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import Flatpickr from "react-flatpickr";
import "flatpickr/dist/flatpickr.min.css";
import toast, { Toaster } from "react-hot-toast";

interface Sprint {
  id: string;
  name: string;
}

interface KpiItem {
  id: string;
  sprintId: string;
  userId: string;
  title: string;
  description: string;
  target: number;
  achieved: number;
  date: string;
  createdBy: string;
  createdAt: string;
}

const KPI: React.FC = () => {
  const [kpis, setKpis] = useState<KpiItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [sprints, setSprints] = useState<Sprint[]>([]);

  // Permission state
  const [permissions, setPermissions] = useState<string[]>([]);
  const [denied, setDenied] = useState(false);
  const [permLoading, setPermLoading] = useState(true);

  const [form, setForm] = useState({
    sprintId: "",
    title: "",
    description: "",
    target: "",
    achieved: "",
    date: "",
  });

  // NEW STATE for edit mode
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleForm = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const loadSprints = async () => {
    try {
      const res = await axios.get("/api/sprint");
      const list = res?.data?.data ?? [];
      setSprints(list);
    } catch {
    }
  };

  const loadPermissions = async () => {
    try {
      const aksesRes = await axios.get("/api/akses");
      const userPermissions =
        aksesRes?.data?.paketData?.data?.permissions ?? [];

      setPermissions(userPermissions);

      if (!userPermissions.includes("GET_KPI")) {
        setDenied(true);
      }
    } catch (err) {
    } finally {
      setPermLoading(false);
    }
  };

  const loadKpis = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/kpi", { credentials: "include" });
      const data = await res.json();
      const items = Array.isArray(data?.data) ? data.data : data;
      setKpis(Array.isArray(items) ? items : []);
    } catch (e) {
      setKpis([]);
    } finally {
      setLoading(false);
    }
  };

  const submitKpi = async () => {
    try {
      if (!form.sprintId || !form.title || !form.target || !form.date) {
        toast.error("⚠️ Sprint, Judul, Target, dan Tanggal wajib diisi");
        return;
      }

      const meRes = await fetch("/api/me", { credentials: "include" });
      const meData = await meRes.json();
      const currentUserId = meData?.data?.data?.id || "";

      const body = {
        sprintId: form.sprintId,
        userId: currentUserId,
        title: form.title,
        description: form.description,
        target: Number(form.target),
        achieved: Number(form.achieved),
        date: form.date,
        createdBy: currentUserId,
      };

      const res = await fetch("/api/kpi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        credentials: "include",
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData?.details?.message || errorData?.message || "Gagal membuat KPI");
      }

      toast.success("✅ KPI berhasil dibuat!");
      await loadKpis();

      setForm({
        sprintId: "",
        title: "",
        description: "",
        target: "",
        achieved: "",
        date: "",
      });
    } catch (err: any) {
      toast.error(`❌ ${err.message || "Gagal membuat KPI"}`);
    }
  };

  // =============================
  // NEW: EDIT FUNCTION
  // =============================
  const startEdit = (item: KpiItem) => {
    setEditingId(item.id);
    setForm({
      sprintId: item.sprintId,
      title: item.title,
      description: item.description,
      target: String(item.target),
      achieved: String(item.achieved),
      date: item.date.split("T")[0],
    });
  };

  const updateKpi = async () => {
    try {
      if (!form.sprintId || !form.title || !form.target || !form.date) {
        toast.error("⚠️ Sprint, Judul, Target, dan Tanggal wajib diisi");
        return;
      }

      const body = {
        sprintId: form.sprintId,
        title: form.title,
        description: form.description,
        target: Number(form.target),
        achieved: Number(form.achieved),
        date: form.date,
      };

      const res = await fetch(`/api/kpi/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        credentials: "include",
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData?.details?.message || errorData?.message || "Gagal update KPI");
      }

      toast.success("✅ KPI berhasil diupdate!");
      await loadKpis();

      setEditingId(null);
      setForm({
        sprintId: "",
        title: "",
        description: "",
        target: "",
        achieved: "",
        date: "",
      });
    } catch (err: any) {
      toast.error(`❌ ${err.message || "Gagal update KPI"}`);
    }
  };

  // =============================
  // NEW: DELETE FUNCTION
  // =============================
  const deleteKpi = async (id: string) => {
    const confirm = await Swal.fire({
      title: "Hapus KPI?",
      text: "Data yang terhapus tidak bisa dikembalikan.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, hapus",
      cancelButtonText: "Batal",
      reverseButtons: true,
    });

    if (!confirm.isConfirmed) return;

    try {
      await fetch(`/api/kpi/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      await loadKpis();

      Swal.fire({
        title: "Berhasil!",
        text: "KPI berhasil dihapus.",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });

    } catch (err) {

      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menghapus data.",
        icon: "error",
      });
    }
  };


  useEffect(() => {
    loadPermissions();
    loadSprints();
  }, []);

  useEffect(() => {
    if (!permLoading && !denied) {
      loadKpis();
    }
  }, [permLoading, denied]);

  if (permLoading) return <p className="text-center text-gray-500">Loading...</p>;

  return (
    <>
      <Toaster position="top-right" />
      <div className="w-full px-4 py-8">
        <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-6xl mx-auto">

          {denied && (
            <div className="absolute inset-0 z-20 flex items-center justify-center">
              <div className="absolute inset-0 backdrop-blur-sm"></div>
              <div className="relative p-10 rounded-md text-center max-w-md mx-auto">
                <i className="material-symbols-outlined text-5xl text-gray-700 dark:text-gray-300">
                  lock
                </i>
                <h3 className="text-xl font-semibold mb-2 text-gray-800 dark:text-white">Akses Ditolak</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
                  Paket Anda tidak memiliki izin untuk fitur ini.
                </p>
                <a href="/langganan" className="px-5 py-2 bg-primary-500 text-white rounded hover:bg-primary-600 transition">
                  Upgrade Paket
                </a>
              </div>
            </div>
          )}

          {/* LEFT FORM */}
          <div className="bg-white dark:bg-[#0c1427] border border-slate-100 dark:border-[#1f2a44] rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 sm:px-8 py-6 border-b border-slate-100 dark:border-[#1f2a44] bg-gradient-to-r from-slate-50 to-white dark:from-[#0c1427] dark:to-[#111c32]">
              <h5 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <i className="material-symbols-outlined text-primary-500">flag</i>
                {editingId ? "Edit KPI" : "Tambah KPI"}
              </h5>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Tetapkan target dan capaian KPI untuk sprint</p>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Sprint</label>
                <div className="relative">
                  <i className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">playlist_add_check</i>
                  <select
                    name="sprintId"
                    value={form.sprintId}
                    onChange={handleForm}
                    className="w-full pl-11 pr-10 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all appearance-none"
                  >
                    <option value="" disabled>{loading ? "Memuat sprint..." : "Pilih Sprint"}</option>
                    {sprints
                      .filter((s) => {
                        // Jika sedang edit, tampilkan sprint yang sedang diedit
                        if (editingId && form.sprintId === s.id) return true;
                        // Hilangkan sprint yang sudah ada KPI-nya
                        return !kpis.some((kpi) => kpi.sprintId === s.id);
                      })
                      .map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                  </select>
                  <i className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">expand_more</i>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Sprint yang sudah memiliki KPI tidak akan ditampilkan</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Judul KPI</label>
                <input
                  name="title"
                  placeholder="Misal: Meningkatkan konversi signup"
                  value={form.title}
                  onChange={handleForm}
                  className="w-full px-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Deskripsi</label>
                <textarea
                  name="description"
                  placeholder="Detail KPI dan cara pengukurannya"
                  value={form.description}
                  onChange={handleForm}
                  rows={3}
                  className="w-full px-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Target</label>
                  <div className="relative">
                    <i className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">flag</i>
                    <input
                      name="target"
                      type="number"
                      placeholder="0"
                      value={form.target}
                      onChange={handleForm}
                      className="w-full pl-11 pr-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Achieved</label>
                  <div className="relative">
                    <i className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">check_circle</i>
                    <input
                      name="achieved"
                      type="number"
                      placeholder="0"
                      value={form.achieved}
                      onChange={handleForm}
                      className="w-full pl-11 pr-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                  <i className="material-symbols-outlined text-base text-primary-500">event</i>
                  Tanggal
                </label>
                <div className="relative">
                  <i className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">calendar_today</i>
                  <Flatpickr
                    value={form.date}
                    onChange={([date]) => {
                      if (date) {
                        // Format tanggal lokal tanpa konversi timezone
                        const year = date.getFullYear();
                        const month = String(date.getMonth() + 1).padStart(2, '0');
                        const day = String(date.getDate()).padStart(2, '0');
                        setForm({ ...form, date: `${year}-${month}-${day}` });
                      } else {
                        setForm({ ...form, date: "" });
                      }
                    }}
                    options={{ dateFormat: "Y-m-d" }}
                    className="w-full pl-11 pr-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                    placeholder="Pilih tanggal"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={editingId ? updateKpi : submitKpi}
                  className="flex-1 py-3 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white rounded-xl font-semibold shadow-lg shadow-primary-500/30 hover:shadow-xl hover:shadow-primary-500/40 transition"
                >
                  <span className="flex items-center justify-center gap-2">
                    <i className="material-symbols-outlined text-lg">{editingId ? "save" : "add_task"}</i>
                    {editingId ? "Update KPI" : "Submit KPI"}
                  </span>
                </button>

                {editingId && (
                  <button
                    onClick={() => {
                      setEditingId(null);
                      setForm({ sprintId: "", title: "", description: "", target: "", achieved: "", date: "" });
                    }}
                    className="flex-1 py-3 border border-slate-200 dark:border-[#1f2a44] text-slate-700 dark:text-slate-200 rounded-xl font-semibold hover:bg-slate-100 dark:hover:bg-[#1f2a44] transition"
                  >
                    Batal Edit
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT LIST */}
          <div className="bg-white dark:bg-[#0c1427] border border-slate-100 dark:border-[#1f2a44] rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 sm:px-8 py-6 border-b border-slate-100 dark:border-[#1f2a44] bg-gradient-to-r from-slate-50 to-white dark:from-[#0c1427] dark:to-[#111c32] flex items-center gap-2">
              <i className="material-symbols-outlined text-primary-500">insights</i>
              <div>
                <h5 className="text-xl font-bold text-slate-800 dark:text-white">Data KPI</h5>
                <p className="text-sm text-slate-500 dark:text-slate-400">Lihat daftar KPI yang telah dibuat</p>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              {loading ? (
                <div className="flex items-center justify-center py-10">
                  <i className="material-symbols-outlined animate-spin text-3xl text-primary-500">autorenew</i>
                </div>
              ) : kpis.length === 0 ? (
                <div className="flex flex-col items-center gap-3 text-center py-10">
                  <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-[#1f2a44] flex items-center justify-center">
                    <i className="material-symbols-outlined text-2xl text-slate-400">folder_off</i>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 font-medium">Belum ada KPI.</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">Tambahkan KPI untuk memulai tracking.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {kpis.map((item) => (
                    <div key={item.id} className="p-4 sm:p-5 border border-slate-100 dark:border-[#1f2a44] rounded-xl bg-slate-50 dark:bg-[#0f172a] hover:border-primary-200 dark:hover:border-primary-500/40 hover:shadow-md transition">
                      <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                        <div>
                          <p className="text-lg font-semibold text-slate-800 dark:text-white">{item.title}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">Sprint: {sprints.find((s) => s.id === item.sprintId)?.name || "-"}</p>
                        </div>
                        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-200 dark:bg-[#1f2a44] text-slate-600 dark:text-slate-300">{item.date.split("T")[0]}</span>
                      </div>

                      <p className="text-sm text-slate-700 dark:text-slate-200 mb-2">{item.description || "-"}</p>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                        <div className="px-3 py-2 rounded-lg bg-white dark:bg-[#182338] border border-slate-100 dark:border-[#1f2a44]">
                          <p className="text-xs text-slate-500 dark:text-slate-400">Target</p>
                          <p className="text-base font-semibold text-slate-800 dark:text-white">{item.target}</p>
                        </div>
                        <div className="px-3 py-2 rounded-lg bg-white dark:bg-[#182338] border border-slate-100 dark:border-[#1f2a44]">
                          <p className="text-xs text-slate-500 dark:text-slate-400">Achieved</p>
                          <p className="text-base font-semibold text-emerald-600 dark:text-emerald-400">{item.achieved}</p>
                        </div>
                        <div className="px-3 py-2 rounded-lg bg-white dark:bg-[#182338] border border-slate-100 dark:border-[#1f2a44]">
                          <p className="text-xs text-slate-500 dark:text-slate-400">Gap</p>
                          <p className="text-base font-semibold text-amber-600 dark:text-amber-400">{item.target - item.achieved}</p>
                        </div>
                        <div className="px-3 py-2 rounded-lg bg-white dark:bg-[#182338] border border-slate-100 dark:border-[#1f2a44]">
                          <p className="text-xs text-slate-500 dark:text-slate-400">Progress</p>
                          <p className="text-base font-semibold text-primary-600 dark:text-primary-400">{item.target ? Math.round((item.achieved / item.target) * 100) : 0}%</p>
                        </div>
                      </div>

                      <div className="flex gap-2 mt-4">
                        <button
                          onClick={() => startEdit(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-amber-200 text-amber-700 bg-amber-50 hover:bg-amber-100 dark:border-amber-500/40 dark:text-amber-300 dark:bg-amber-900/30 transition"
                        >
                          <i className="material-symbols-outlined text-base">edit</i>
                          Edit
                        </button>

                        <button
                          onClick={() => deleteKpi(item.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-red-200 text-red-700 bg-red-50 hover:bg-red-100 dark:border-red-500/40 dark:text-red-300 dark:bg-red-900/30 transition"
                        >
                          <i className="material-symbols-outlined text-base">delete</i>
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default KPI;
