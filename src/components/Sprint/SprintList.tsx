"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { Dialog, DialogBackdrop, DialogPanel } from "@headlessui/react";
import Swal from "sweetalert2";
import ExportButton from "@/components/Export/ExportButton";
import { exportToPDF, exportToExcel, sprintColumns } from "@/utils/exportUtils";

interface Sprint {
  id: string;
  name: string;
  goal?: string;
  description?: string;
  startDate: string;
  endDate: string;
  status: "PLANNED" | "IN_PROGRESS" | "DONE";
  storyPoints?: number;
  progress?: number;
  createdBy: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
}

const SprintList: React.FC = () => {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [loading, setLoading] = useState(true);

  const [permissions, setPermissions] = useState<string[]>([]);
  const [denied, setDenied] = useState(false);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState(false);

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage] = useState<number>(10);

  const [search, setSearch] = useState<string>("");

  const [form, setForm] = useState({
    name: "",
    goal: "",
    description: "",
    startDate: "",
    endDate: "",
    status: "PLANNED",
    storyPoints: 0,
    progress: 0,
  });

  const handleForm = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // =============================
  // PERMISSION CHECK
  // =============================
  useEffect(() => {
    const loadPermissions = async () => {
      try {
        const aksesRes = await axios.get("/api/akses");
        const userPermissions =
          aksesRes?.data?.paketData?.data?.permissions ?? [];

        setPermissions(userPermissions);

        if (!userPermissions.includes("GET_SPRINT")) {
          setDenied(true);
          setLoading(false);
        }

        if (!userPermissions.includes("POST_SPRINT")) {
          setIsLocked(true);
        }
      } catch (err) {
      }
    };

    loadPermissions();
  }, []);

  // =============================
  // FETCH SPRINTS
  // =============================
  const loadSprints = async () => {
    try {
      const res = await axios.get("/api/sprint");
      const data = res.data;
      setSprints(Array.isArray(data.data) ? data.data : []);
    } catch (err) {
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!denied && permissions.length > 0) {
      loadSprints();
    }
  }, [permissions, denied]);

  useEffect(() => {
    setCurrentPage(1);
  }, [sprints, search, itemsPerPage]);

  // =============================
  // CREATE SPRINT
  // =============================
  const submitSprint = async () => {
    try {
      const formatISO = (date: string) => {
        if (!date) return null;
        return new Date(`${date}T00:00:00.000Z`).toISOString();
      };

      await axios.post("/api/sprint", {
        ...form,
        startDate: formatISO(form.startDate),
        endDate: formatISO(form.endDate),
        storyPoints: Number(form.storyPoints),
        progress: Number(form.progress),
      });

      loadSprints();
      setOpen(false);
    } catch (err) {
    }
  };

  // =============================
  // DELETE SPRINT
  // =============================

  const handleDeleteSprint = async (id: string) => {
    Swal.fire({
      title: "Hapus Sprint?",
      text: "Sprint yang dihapus tidak dapat dikembalikan.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Ya, hapus!",
      cancelButtonText: "Batal",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          setDeletingId(id);

          const loadingSwal = Swal.fire({
            title: "Menghapus...",
            text: "Mohon tunggu",
            allowOutsideClick: false,
            didOpen: () => Swal.showLoading(),
          });

          await axios.delete(`/api/sprint/${id}`);

          await loadSprints();

          Swal.fire({
            title: "Berhasil!",
            text: "Sprint berhasil dihapus.",
            icon: "success",
            timer: 1500,
          });
        } catch (err) {
          Swal.fire({
            title: "Gagal!",
            text: "Terjadi kesalahan saat menghapus sprint.",
            icon: "error",
          });
        } finally {
          setDeletingId(null);
        }
      }
    });
  };


  // =============================
  // EDIT SPRINT ROUTE
  // =============================
  const handleEditSprint = (id: string) => {
    router.push(`/sprint/${id}/edit-sprint`);
  };

  // =============================
  // FILTER & PAGINATION
  // =============================
  const filteredSprints = sprints.filter(
    (sprint) =>
      sprint.name.toLowerCase().includes(search.toLowerCase()) ||
      sprint.goal?.toLowerCase().includes(search.toLowerCase()) ||
      sprint.description?.toLowerCase().includes(search.toLowerCase())
  );

  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const current = filteredSprints.slice(indexOfFirst, indexOfLast);

  const totalPages = Math.ceil(filteredSprints.length / itemsPerPage);

  // Clamp current page when data shrinks
  useEffect(() => {
    if (totalPages === 0 && currentPage !== 1) {
      setCurrentPage(1);
    } else if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  if (loading) {
    return <p className="text-center text-gray-500">Loading...</p>;
  }

  return (
    <>
      <div className="relative trezo-card bg-white dark:bg-[#0c1427] mb-6 p-6 md:p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-[#1f2a44]">
        {denied && (
          <div className="absolute inset-0 z-20 flex items-center justify-center">
            <div className="absolute inset-0 backdrop-blur-sm"></div>
            <div className="relative p-10 rounded-md text-center max-w-md mx-auto">
              <i className="material-symbols-outlined text-5xl text-gray-700 dark:text-gray-300">
                lock
              </i>
              <h3 className="text-xl font-semibold mb-2">Akses Ditolak</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
                Paket Anda tidak memiliki izin untuk fitur ini.
              </p>
              <a href="/langganan" className="px-5 py-2 bg-primary-500 text-white rounded hover:bg-primary-600 transition">
                Upgrade Paket
              </a>
            </div>
          </div>
        )}

        {/* HEADER */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-6 gap-4">
          <div>
            <h5 className="text-xl font-bold text-slate-800 dark:text-white">Sprint List</h5>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Kelola semua sprint tim Anda</p>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <div className="relative">
              <i className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl">search</i>
              <input
                type="text"
                placeholder="Cari sprint..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 pr-4 py-2.5 w-64 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
              />
            </div>

            {/* Export Button */}
            <ExportButton
              onExportPDF={() => {
                const exportData = filteredSprints.map((s, idx) => ({
                  no: idx + 1,
                  name: s.name,
                  goal: s.goal || "-",
                  startDate: s.startDate?.split("T")[0] || "-",
                  endDate: s.endDate?.split("T")[0] || "-",
                  status: s.status.replace("_", " "),
                  storyPoints: s.storyPoints || 0,
                  progress: `${s.progress || 0}%`,
                }));
                exportToPDF(exportData, sprintColumns, "Laporan Sprint", "sprint-report");
              }}
              onExportExcel={() => {
                const exportData = filteredSprints.map((s, idx) => ({
                  no: idx + 1,
                  name: s.name,
                  goal: s.goal || "-",
                  startDate: s.startDate?.split("T")[0] || "-",
                  endDate: s.endDate?.split("T")[0] || "-",
                  status: s.status.replace("_", " "),
                  storyPoints: s.storyPoints || 0,
                  progress: `${s.progress || 0}%`,
                }));
                exportToExcel(exportData, sprintColumns, "Sprint", "sprint-report");
              }}
              disabled={filteredSprints.length === 0}
            />

            <a
              href="/sprint/add-sprint"
              className={`inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-medium shadow-lg shadow-primary-500/30 hover:shadow-xl hover:shadow-primary-500/40 hover:-translate-y-0.5 transition-all duration-200 ${isLocked ? "opacity-40 cursor-not-allowed pointer-events-none" : ""
                }`}
            >
              <i className="material-symbols-outlined text-xl">add</i>
              Add Sprint
            </a>
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-[#1f2a44]">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-[#15203c] dark:to-[#1a2847]">
                <th className="px-4 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">No</th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Name</th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Goal</th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Start</th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">End</th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Status</th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Points</th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Progress</th>
                <th className="px-4 py-4 text-center text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-[#1f2a44]">
              {current.map((sprint, idx) => {
                const start = sprint.startDate?.split("T")[0] ?? "-";
                const end = sprint.endDate?.split("T")[0] ?? "-";
                const rowNumber = (currentPage - 1) * itemsPerPage + idx + 1;

                const statusColors: Record<string, string> = {
                  PLANNED: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
                  IN_PROGRESS: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
                  DONE: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
                };

                return (
                  <tr key={sprint.id} className="hover:bg-slate-50 dark:hover:bg-[#131d35] transition-colors">
                    <td className="px-4 py-4 text-sm font-medium text-slate-500 dark:text-slate-400">{rowNumber}</td>
                    <td className="px-4 py-4 text-sm font-semibold text-slate-800 dark:text-white">{sprint.name}</td>
                    <td className="px-4 py-4 text-sm text-slate-600 dark:text-slate-300">{sprint.goal || "-"}</td>
                    <td className="px-4 py-4 text-sm text-slate-600 dark:text-slate-300">{start}</td>
                    <td className="px-4 py-4 text-sm text-slate-600 dark:text-slate-300">{end}</td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[sprint.status] || "bg-gray-100 text-gray-700"}`}>
                        {sprint.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600 dark:text-slate-300">{sprint.storyPoints || 0}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-primary-500 to-primary-600 rounded-full transition-all"
                            style={{ width: `${sprint.progress || 0}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{sprint.progress || 0}%</span>
                      </div>
                    </td>

                    {/* ACTION BUTTONS */}
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-center gap-1">
                        {/* EDIT */}
                        <button
                          type="button"
                          onClick={() => handleEditSprint(sprint.id)}
                          className={`p-2 rounded-lg transition-all ${isLocked
                            ? "cursor-not-allowed text-slate-300 dark:text-slate-600"
                            : "text-slate-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20"
                            }`}
                          disabled={isLocked}
                          title="Edit"
                        >
                          <i className="material-symbols-outlined text-xl">edit</i>
                        </button>

                        {/* DELETE */}
                        <button
                          type="button"
                          className={`p-2 rounded-lg transition-all ${isLocked || deletingId === sprint.id
                            ? "cursor-not-allowed text-slate-300 dark:text-slate-600"
                            : "text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                            }`}
                          onClick={() => handleDeleteSprint(sprint.id)}
                          disabled={isLocked || deletingId === sprint.id}
                          title="Delete"
                        >
                          {deletingId === sprint.id ? (
                            <i className="material-symbols-outlined text-xl animate-spin">autorenew</i>
                          ) : (
                            <i className="material-symbols-outlined text-xl">delete</i>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {current.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                        <i className="material-symbols-outlined text-3xl text-slate-400">sprint</i>
                      </div>
                      <p className="text-slate-500 dark:text-slate-400 font-medium">Tidak ada sprint ditemukan</p>
                      <p className="text-sm text-slate-400 dark:text-slate-500">Coba ubah filter atau tambah sprint baru</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex flex-col sm:flex-row items-center justify-between mt-6 gap-4">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Menampilkan <span className="font-medium text-slate-700 dark:text-slate-200">{filteredSprints.length === 0 ? 0 : indexOfFirst + 1}</span> -{" "}
            <span className="font-medium text-slate-700 dark:text-slate-200">{Math.min(indexOfLast, filteredSprints.length)}</span> dari{" "}
            <span className="font-medium text-slate-700 dark:text-slate-200">{filteredSprints.length}</span> sprint
          </p>

          <div className="flex items-center gap-1 bg-slate-50 dark:bg-[#0f172a] px-2 py-2 rounded-xl border border-slate-200 dark:border-[#1f2a44]">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1 || totalPages === 0}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-[#1f2a44] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <i className="material-symbols-outlined text-xl">chevron_left</i>
            </button>

            {(() => {
              const pages: Array<number | string> = [];
              if (totalPages <= 5) {
                for (let i = 1; i <= totalPages; i += 1) pages.push(i);
              } else {
                pages.push(1);
                const start = Math.max(2, currentPage - 1);
                const end = Math.min(totalPages - 1, currentPage + 1);
                if (start > 2) pages.push("left-ellipsis");
                for (let i = start; i <= end; i += 1) pages.push(i);
                if (end < totalPages - 1) pages.push("right-ellipsis");
                pages.push(totalPages);
              }

              return pages.map((page, idx) => {
                if (typeof page === "string") {
                  return (
                    <span
                      key={`${page}-${idx}`}
                      className="min-w-[40px] h-10 flex items-center justify-center text-slate-400 dark:text-slate-500"
                    >
                      ...
                    </span>
                  );
                }

                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`min-w-[40px] h-10 rounded-lg font-medium transition-all ${currentPage === page
                      ? "bg-primary-500 text-white shadow-lg shadow-primary-500/30"
                      : "text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-[#1f2a44]"
                      }`}
                  >
                    {page}
                  </button>
                );
              });
            })()}

            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages || 1))}
              disabled={currentPage === totalPages || totalPages === 0}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-[#1f2a44] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <i className="material-symbols-outlined text-xl">chevron_right</i>
            </button>
          </div>
        </div>
      </div>

      {/* MODAL ADD SPRINT */}
      <Dialog open={open} onClose={setOpen}>
        <DialogBackdrop className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40" />

        <DialogPanel className="fixed top-1/2 left-1/2 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-[#0c1427] rounded-2xl shadow-2xl z-50 overflow-hidden">
          {/* Modal Header */}
          <div className="px-6 py-5 border-b border-slate-100 dark:border-[#1f2a44] bg-gradient-to-r from-slate-50 to-white dark:from-[#0c1427] dark:to-[#111c32]">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white">Add Sprint</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Buat sprint baru untuk tim</p>
          </div>

          {/* Modal Body */}
          <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
            <div>
              <label className="block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Nama Sprint</label>
              <input
                name="name"
                placeholder="Masukkan nama sprint"
                value={form.name}
                onChange={handleForm}
                className="w-full px-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Tujuan</label>
              <input
                name="goal"
                placeholder="Tujuan sprint"
                value={form.goal}
                onChange={handleForm}
                className="w-full px-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Deskripsi</label>
              <textarea
                name="description"
                placeholder="Deskripsi sprint"
                value={form.description}
                onChange={handleForm}
                rows={3}
                className="w-full px-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Tanggal Mulai</label>
                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleForm}
                  className="w-full px-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                />
              </div>
              <div>
                <label className="block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Tanggal Selesai</label>
                <input
                  type="date"
                  name="endDate"
                  value={form.endDate}
                  onChange={handleForm}
                  className="w-full px-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Status</label>
              <select
                name="status"
                value={form.status}
                onChange={handleForm}
                className="w-full px-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
              >
                <option value="PLANNED">📋 Direncanakan</option>
                <option value="IN_PROGRESS">🚀 Sedang Berjalan</option>
                <option value="DONE">✅ Selesai</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Story Points</label>
                <input
                  type="number"
                  name="storyPoints"
                  placeholder="0"
                  value={form.storyPoints}
                  onChange={handleForm}
                  min="0"
                  className="w-full px-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                />
              </div>
              <div>
                <label className="block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Progress (%)</label>
                <input
                  type="number"
                  name="progress"
                  placeholder="0"
                  value={form.progress}
                  onChange={handleForm}
                  min="0"
                  max="100"
                  className="w-full px-4 py-3 border border-slate-200 dark:border-[#1f2a44] rounded-xl bg-white dark:bg-[#0c1427] text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                />
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="px-6 py-4 border-t border-slate-100 dark:border-[#1f2a44] bg-slate-50 dark:bg-[#0a1122] flex justify-end gap-3">
            <button
              onClick={() => setOpen(false)}
              className="px-5 py-2.5 border border-slate-300 dark:border-[#1f2a44] text-slate-700 dark:text-slate-300 rounded-xl font-medium hover:bg-slate-100 dark:hover:bg-[#1f2a44] transition-all"
            >
              Batal
            </button>
            <button
              onClick={submitSprint}
              className="px-5 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-medium shadow-lg shadow-primary-500/30 hover:shadow-xl hover:shadow-primary-500/40 hover:-translate-y-0.5 transition-all duration-200"
            >
              <span className="flex items-center gap-2">
                <i className="material-symbols-outlined text-lg">save</i>
                Simpan
              </span>
            </button>
          </div>
        </DialogPanel>
      </Dialog>
    </>
  );
};

export default SprintList;
