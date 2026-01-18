"use client";

import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import Flatpickr from "react-flatpickr";
import "flatpickr/dist/flatpickr.min.css";
import toast, { Toaster } from "react-hot-toast";
import Swal from "sweetalert2";

interface StandUpItem {
  sprintId: string;
  id: string;
  userId: string;
  yesterday: string;
  today: string;
  blockers: string;
  date: string;
  createdAt: string;
  userName?: string; // optional, for display
}

interface Member {
  id: string;
  firstName: string;
  // add more fields if needed
}

interface Sprint {
  id: string;
  name: string;
}

const StandUp: React.FC = () => {
  const [standups, setStandups] = useState<StandUpItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [currentUser, setCurrentUser] = useState<{ id: string; firstName: string } | null>(null);
  const [memberMap, setMemberMap] = useState<Record<string, Member>>({});
  const [denied, setDenied] = useState(false);
  const [isLocked, setIsLocked] = useState(false);

  const [form, setForm] = useState({
    sprintId: "",
    yesterday: "",
    today: "",
    blockers: "",
    date: "",
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const historyRef = useRef<HTMLDivElement>(null);

  const handleForm = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Load Sprints
  const loadSprints = async () => {
    try {
      const res = await axios.get("/api/sprint");
      setSprints(res.data?.data ?? []);
    } catch (err) {
    }
  };

  // Load Standups & member names
  const loadStandups = async () => {
    try {
      const res = await axios.get("/api/standup");
      const standupList: StandUpItem[] = Array.isArray(res.data.data) ? res.data.data : [];
      // Ambil semua userId unik
      const userIds = Array.from(new Set(standupList.map(item => item.userId)));
      // Fetch member data untuk setiap userId
      const memberResults = await Promise.all(
        userIds.map(async (id) => {
          try {
            const res = await axios.get(`/api/member/${id}`);
            console.log(res.data.data?.data || res.data.data);
            return { id, member: res.data.data?.data || res.data.data };
          } catch {
            return { id, member: { id, firstName: "Unknown" } };
          }
        })
      );
      // Buat map userId -> member
      const memberMapObj: Record<string, Member> = {};
      memberResults.forEach(({ id, member }) => {
        memberMapObj[id] = member;
      });
      setMemberMap(memberMapObj);
      setStandups(standupList);
      setTimeout(() => {
        historyRef.current?.scrollTo({ top: historyRef.current.scrollHeight, behavior: "smooth" });
      }, 100);
    } catch (err) {
    }
    setLoading(false);
  };

  // Load current logged-in user
  const loadCurrentUser = async () => {
    try {
      const res = await axios.get("/api/me");
      setCurrentUser(res.data.data.data);
    } catch (err) {
    }
  };

  // Load permissions
  const loadPermissions = async () => {
    try {
      const aksesRes = await axios.get("/api/akses");
      const userPermissions = aksesRes?.data?.paketData?.data?.permissions ?? [];

      if (!userPermissions.includes("GET_STANDUP")) {
        setDenied(true);
        setLoading(false);
      }

      if (!userPermissions.includes("POST_STANDUP")) {
        setIsLocked(true);
      }
    } catch (err) {
      console.error("Failed to load permissions", err);
    }
  };

  useEffect(() => {
    loadPermissions();
  }, []);

  useEffect(() => {
    if (!denied) {
      const init = async () => {
        await Promise.all([loadSprints(), loadStandups(), loadCurrentUser()]);
      };
      init();
    }
  }, [denied]);

  // Submit Standup (Create or Update)
  const submitStandup = async () => {
    try {
      if (!form.sprintId || !form.date) {
        toast.error("⚠️ Sprint dan Tanggal wajib diisi");
        return;
      }

      if (editingId) {
        // Update via PUT body
        await axios.put("/api/standup", { standupId: editingId, ...form });
        setEditingId(null);
        toast.success("✅ Standup berhasil diupdate!");
      } else {
        // Create
        await axios.post("/api/standup", form);
        toast.success("✅ Standup berhasil dibuat!");
      }

      await loadStandups();
      setForm({ sprintId: "", yesterday: "", today: "", blockers: "", date: "" });
    } catch (err: any) {
      const errorMsg = err.response?.data?.details?.message || err.response?.data?.message || "Gagal submit standup";
      toast.error(`❌ ${errorMsg}`);
    }
  };

  // Edit Standup
  const editStandup = (item: StandUpItem) => {
    setEditingId(item.id);
    setForm({
      sprintId: item.sprintId,
      yesterday: item.yesterday,
      today: item.today,
      blockers: item.blockers,
      date: item.date.split("T")[0],
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete Standup
  const deleteStandup = async (id: string) => {
    const result = await Swal.fire({
      title: "Hapus Standup?",
      text: "Data standup ini akan dihapus permanen!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Ya, Hapus!",
      cancelButtonText: "Batal",
    });

    if (!result.isConfirmed) return;

    try {
      // Delete via body
      await axios.delete("/api/standup", { data: { standupId: id } });
      toast.success("🗑️ Standup berhasil dihapus!");
      await loadStandups();
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || "Gagal hapus standup";
      toast.error(`❌ ${errorMsg}`);
    }
  };
  const getSprintName = (id: string) => {
    return sprints.find(s => s.id === id)?.name || "-";
  };

  return (
    <>
      <Toaster position="top-right" />
      <div className="w-full px-4 py-8">
        <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Akses Ditolak UI */}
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
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center">
                  <i className="material-symbols-outlined">edit_note</i>
                </div>
                <div>
                  <h5 className="text-xl font-bold text-slate-800 dark:text-white">Daily Standup</h5>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Catat update harian tim dengan rapi</p>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                  <i className="material-symbols-outlined text-base text-primary-500">flag</i>
                  Sprint
                </label>
                <div className="relative">
                  <i className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">playlist_add_check</i>
                  <select
                    name="sprintId"
                    value={form.sprintId}
                    onChange={handleForm}
                    className="w-full pl-11 pr-10 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all appearance-none"
                  >
                    <option value="" disabled>{loading ? "Memuat sprint..." : "Pilih Sprint"}</option>
                    {sprints.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                  <i className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">expand_more</i>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Pilih sprint aktif untuk mencatat standup.</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Kemarin</label>
                <textarea
                  name="yesterday"
                  placeholder="Apa yang kamu kerjakan kemarin?"
                  value={form.yesterday}
                  onChange={handleForm}
                  className="w-full px-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all resize-none"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Hari Ini</label>
                <textarea
                  name="today"
                  placeholder="Apa yang akan kamu kerjakan hari ini?"
                  value={form.today}
                  onChange={handleForm}
                  className="w-full px-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all resize-none"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                  <i className="material-symbols-outlined text-base text-red-500">warning</i>
                  Kendala
                </label>
                <textarea
                  name="blockers"
                  placeholder="Ada kendala?"
                  value={form.blockers}
                  onChange={handleForm}
                  className="w-full px-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-red-400/40 focus:border-red-300 transition-all resize-none"
                  rows={3}
                />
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

              <button
                onClick={submitStandup}
                className="w-full py-3.5 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white rounded-xl font-semibold shadow-lg shadow-primary-500/30 hover:shadow-xl hover:shadow-primary-500/40 transition active:scale-[0.99]"
              >
                <span className="flex items-center justify-center gap-2">
                  <i className="material-symbols-outlined text-lg">{editingId ? "save" : "task_alt"}</i>
                  {editingId ? "Update Standup" : "Submit Standup"}
                </span>
              </button>
            </div>
          </div>

          {/* RIGHT HISTORY */}
          <div ref={historyRef} className="bg-white dark:bg-[#0c1427] border border-slate-100 dark:border-[#1f2a44] rounded-2xl shadow-sm overflow-hidden max-h-[600px] flex flex-col">
            <div className="px-6 sm:px-8 py-6 border-b border-slate-100 dark:border-[#1f2a44] bg-gradient-to-r from-slate-50 to-white dark:from-[#0c1427] dark:to-[#111c32]">
              <h5 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <i className="material-symbols-outlined text-primary-500">history</i>
                Standup History
              </h5>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Lihat catatan harian sebelumnya</p>
            </div>

            <div className="p-6 sm:p-8 overflow-y-auto flex-1">
              {loading ? (
                <div className="flex items-center justify-center py-10">
                  <i className="material-symbols-outlined animate-spin text-3xl text-primary-500">autorenew</i>
                </div>
              ) : standups.length === 0 ? (
                <div className="flex flex-col items-center gap-3 text-center py-10">
                  <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-[#1f2a44] flex items-center justify-center">
                    <i className="material-symbols-outlined text-2xl text-slate-400">event_busy</i>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 font-medium">Belum ada standup.</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">Mulai catat progress harian untuk tim.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {standups.map((item) => {
                    const date = item.date?.split("T")[0];
                    const member = memberMap[item.userId];
                    return (
                      <div key={item.id} className="p-4 sm:p-5 border border-slate-100 dark:border-[#1f2a44] rounded-xl bg-slate-50 dark:bg-[#0f172a] hover:border-primary-200 dark:hover:border-primary-500/40 hover:shadow-md transition">
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                          <div className="flex items-center gap-2">
                            <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 flex items-center justify-center text-sm font-semibold">
                              {(member?.firstName || "U").slice(0, 1).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-800 dark:text-white">{member?.firstName || "Unknown"}</p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">Sprint: {getSprintName(item.sprintId)}</p>
                            </div>
                          </div>
                          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-200 dark:bg-[#1f2a44] text-slate-600 dark:text-slate-300">{date}</span>
                        </div>

                        <div className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                          <p><span className="font-semibold text-slate-600 dark:text-slate-400">Yesterday:</span> {item.yesterday || "-"}</p>
                          <p><span className="font-semibold text-slate-600 dark:text-slate-400">Today:</span> {item.today || "-"}</p>
                          <p className="text-red-500 dark:text-red-400"><span className="font-semibold">Kendala:</span> {item.blockers || "-"}</p>
                        </div>

                        <div className="flex gap-2 mt-4">
                          <button
                            onClick={() => editStandup(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-amber-200 text-amber-700 bg-amber-50 hover:bg-amber-100 dark:border-amber-500/40 dark:text-amber-300 dark:bg-amber-900/30 transition"
                          >
                            <i className="material-symbols-outlined text-base">edit</i>
                            Edit
                          </button>
                          <button
                            onClick={() => deleteStandup(item.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-red-200 text-red-700 bg-red-50 hover:bg-red-100 dark:border-red-500/40 dark:text-red-300 dark:bg-red-900/30 transition"
                          >
                            <i className="material-symbols-outlined text-base">delete</i>
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default StandUp;
