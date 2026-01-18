"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import axios from "axios";
import Swal from "sweetalert2";

interface Member {
  id: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  isVerified?: boolean | string;
  role?: string;
  permissions?: string | string[];
  image?: string;
  companyId: string;
  companyName?: string;
  company?: {
    id?: string;
    name?: string;
    companyName?: string;
    nama?: string;
    title?: string;
    label?: string;
  };
}

const MemberList: React.FC = () => {
  const [members, setMembers] = useState<Member[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 10;

  const [isLocked, setIsLocked] = useState(false);
  const [lockMessage, setLockMessage] = useState("");

  const [permLoading, setPermLoading] = useState(true);
  const [denied, setDenied] = useState(false);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [companyMap, setCompanyMap] = useState<Record<string, string>>({});
  const [fallbackCompanyName, setFallbackCompanyName] = useState("");
  const [companyIdFromMe, setCompanyIdFromMe] = useState("");
  const [companyNameFromApi, setCompanyNameFromApi] = useState("");

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const normalizeId = (val: any) => (val === undefined || val === null ? "" : String(val));

  // ============================
  // PERMISSION CHECK
  // ============================
  useEffect(() => {
    const loadPermissions = async () => {
      try {
        const res = await axios.get("/api/akses");
        const userPermissions =
          res?.data?.paketData?.data?.permissions ?? [];

        setPermissions(userPermissions);

        if (!userPermissions.includes("GET_MEMBER")) {
          setDenied(true);
        }
      } catch (err) {
      } finally {
        setPermLoading(false);
      }
    };

    loadPermissions();
  }, []);

  // ============================
  // FETCH DATA MEMBERS
  // ============================
  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const res = await axios.get("/api/member", {
          withCredentials: true,
        });

        if (res.data.status === "error") {
          setIsLocked(true);
          setLockMessage(res.data.message || "Access denied");
          return;
        }

        const data = Array.isArray(res.data)
          ? res.data
          : res.data.data || res.data.members || [];

        setMembers(Array.isArray(data) ? data : []);
      } catch (err) {
        setIsLocked(true);
        setLockMessage("Terjadi kesalahan server");
      }
    };

    fetchMembers();
  }, []);

  // ============================
  // FETCH COMPANY NAME MAP
  // ============================
  useEffect(() => {
    const fetchCompanyMap = async () => {
      try {
        const res = await axios.get("/api/me", { withCredentials: true });
        const payload = res.data?.data?.data
        const companies = payload?.companyId;
        const fallbackName = payload?.companyName || payload?.company || payload?.company_label || "";

        let derivedCompanyId = "";

        const map: Record<string, string> = {};

        if (Array.isArray(companies)) {
          companies.forEach((c: any) => {
            if (!c) return;
            const key = normalizeId(c.id ?? c);
            if (!derivedCompanyId && key) derivedCompanyId = key;
            if (c?.id) {
              map[key] = c.name || c.companyName || c.company || c.nama || c.title || c.label || key;
            }
          });
        } else if (companies && typeof companies === "object" && companies.id) {
          const key = normalizeId(companies.id);
          derivedCompanyId = key;
          map[key] = companies.name || companies.companyName || companies.company || companies.nama || companies.title || companies.label || key;
        } else if (typeof companies === "string") {
          const key = normalizeId(companies);
          derivedCompanyId = key;
          map[key] = fallbackName || key;
        } else if (payload?.companyName) {
          const key = normalizeId(payload?.companyId || payload?.company || payload?.company_label);
          if (key) {
            derivedCompanyId = key;
            map[key] = fallbackName || key;
          }
        }

        setCompanyMap(map);
        setFallbackCompanyName(fallbackName);
        setCompanyIdFromMe(derivedCompanyId);
      } catch (err) {
      }
    };

    fetchCompanyMap();
  }, []);

  // ============================
  // FETCH COMPANY NAME BY ID (from /api/company)
  // ============================
  useEffect(() => {
    const fetchCompanyName = async () => {
      if (!companyIdFromMe) return;
      try {
        const res = await axios.get("/api/company", { withCredentials: true });
        const raw = res?.data;
        const list = Array.isArray(raw)
          ? raw
          : raw?.data || raw?.companies || raw?.items || [];

        if (!Array.isArray(list)) return;

        const target = list.find((c: any) => normalizeId(c?.id) === companyIdFromMe || normalizeId(c?._id) === companyIdFromMe);

        if (target) {
          const name = target.name || target.companyName || target.company || target.nama || target.title || target.label || "";
          setCompanyNameFromApi(name || "");
        }
      } catch (err) {
      }
    };

    fetchCompanyName();
  }, [companyIdFromMe]);

  // ============================
  // SEARCH
  // ============================
  const searchedMembers = members.filter((m) =>
    (
      `${m.name || ""} ${m.firstName || ""} ${m.lastName || ""} ${m.email || ""}`
    )
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  // ============================
  // PAGINATION
  // ============================
  const totalPages = Math.ceil(searchedMembers.length / productsPerPage);
  const paginatedMembers = searchedMembers.slice(
    (currentPage - 1) * productsPerPage,
    currentPage * productsPerPage
  );

  // ============================
  // DELETE MEMBER
  // ============================
  const handleDeleteMember = async (id: string) => {
    const result = await Swal.fire({
      title: "Apakah Anda yakin?",
      text: "Member akan dihapus permanen!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, hapus!",
      cancelButtonText: "Batal",
    });

    if (!result.isConfirmed) return;

    try {
      setDeletingId(id);
      const res = await axios.delete(`/api/member/${id}`, {
        withCredentials: true,
      });

      if (res.data.status === "error") {
        Swal.fire("Error!", res.data.message || "Gagal menghapus member", "error");
        return;
      }

      setMembers((prev) => prev.filter((m) => m.id !== id));
      Swal.fire("Terhapus!", "Member berhasil dihapus.", "success");
    } catch (err: any) {
      Swal.fire("Error!", err.response?.data?.message || err.message, "error");
    } finally {
      setDeletingId(null);
    }
  };

  // ============================
  // EDIT MEMBER CONFIRM (OPTIONAL)
  // ============================
  const handleEditMember = async (id: string) => {
    const result = await Swal.fire({
      title: "Edit Member",
      text: "Apakah Anda ingin mengedit member ini?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Ya, edit",
      cancelButtonText: "Batal",
    });

    if (result.isConfirmed) {
      window.location.href = `/members/${id}/edit-member`;
    }
  };

  // ============================
  // LOADING PERMISSION
  // ============================
  if (permLoading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-500 shadow-sm dark:border-[#1f2a44] dark:bg-[#0f172a]">
        Loading data...
      </div>
    );
  }

  const renderPermissions = (perms?: string | string[]) => {
    if (!perms) return "-";
    return Array.isArray(perms)
      ? perms.join(" • ") || "-"
      : perms;
  };

  const handleViewMember = (member: Member) => {
    if (isLocked) return;
    setSelectedMember(member);
  };

  const handleCloseDetail = () => {
    setSelectedMember(null);
  };

  return (
    <div className="relative mb-[25px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5 ring-1 ring-black/5 dark:border-[#1f2a44] dark:bg-[#0f172a] dark:ring-white/5">
      {/* OVERLAY AKSES */}
      {denied && (
        <div className="absolute inset-0 z-20 flex items-center justify-center">
          <div className="absolute inset-0 backdrop-blur-sm"></div>
          <div className="relative w-full h-full flex flex-col items-center justify-center">
            <div className="w-full bg-white dark:bg-[#111b2f] shadow-2xl rounded-md p-6 sm:p-8 md:p-10 text-center flex flex-col items-center justify-center max-w-full">
              <div className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center mb-4 mx-auto">
                <i className="material-symbols-outlined text-4xl sm:text-5xl text-gray-700 dark:text-gray-300">lock</i>
              </div>
              <h3 className="text-lg sm:text-xl font-semibold mb-2 text-gray-800 dark:text-gray-100">Akses Ditolak</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4 text-xs sm:text-sm">Paket Anda tidak memiliki izin untuk fitur ini.</p>
              <a href="/langganan" className="px-4 py-2 sm:px-5 sm:py-2 bg-primary-500 text-white rounded hover:bg-primary-600 transition text-xs sm:text-sm">Upgrade Paket</a>
            </div>
          </div>
        </div>
      )}

      {/* HEADER */}
      <div className="trezo-tabs products-tabs">
        <div className="flex flex-col gap-4 border-b border-slate-200 px-6 pb-5 pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-[#1f2a44]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary-600 dark:text-primary-200">Members</p>
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Daftar anggota</h2>
            <p className="text-sm text-slate-500 dark:text-slate-300">Kelola akses, role, dan status verifikasi tim Anda.</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <form className="relative w-full min-w-[260px] sm:min-w-[280px]">
              <label className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                <i className="material-symbols-outlined text-lg">search</i>
              </label>
              <input
                type="text"
                placeholder="Cari member..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-100 disabled:cursor-not-allowed dark:border-[#1f2a44] dark:bg-[#111b2f] dark:text-white dark:focus:border-primary-400 dark:focus:ring-primary-500/20"
              />
            </form>

            <Link
              href="/members/add-member/"
              className={`group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:ring-offset-2 dark:focus:ring-primary-500/50 dark:focus:ring-offset-[#0f172a] ${isLocked
                ? "cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400 dark:border-[#1f2a44] dark:bg-[#111b2f]"
                : "border border-primary-500 bg-gradient-to-r from-primary-600 via-primary-500 to-indigo-500 text-white shadow-lg shadow-primary-500/30 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary-500/40 dark:border-primary-400/50 dark:shadow-primary-500/20 dark:hover:shadow-primary-500/30"
                }`}
            >
              {/* Shine effect */}
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full"></span>

              {/* Icon with pulse effect */}
              <span className={`relative flex h-6 w-6 items-center justify-center rounded-lg transition-all duration-300 ${isLocked ? "" : "bg-white/20 group-hover:scale-110 group-hover:bg-white/30"}`}>
                <i className="material-symbols-outlined text-lg">add</i>
              </span>

              <span className="relative">Tambah Member</span>
            </Link>
          </div>
        </div>

        {/* TABLE */}
        <div className="table-responsive overflow-x-auto">
          <table className="w-full">
            <thead className="text-slate-900 dark:text-white">
              <tr className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:bg-[#132037] dark:text-slate-200">
                {["ID", "Nama", "Email", "Verified", "Role", "Permissions", "Action"].map((header, i) => (
                  <th
                    key={i}
                    className="px-5 py-3 text-left"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-slate-900 dark:text-white">
              {paginatedMembers.map((member, idx) => (
                <tr
                  key={member.id}
                  className={idx % 2 === 0 ? "bg-white dark:bg-transparent" : "bg-slate-50/60 dark:bg-[#0f172a]"}
                >
                  <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-200">{(currentPage - 1) * productsPerPage + idx + 1}</td>
                  <td className="px-5 py-4 text-sm font-semibold">
                    {member.name || `${member.firstName || "-"} ${member.lastName || ""}`.trim() || "-"}
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-200">{member.email || "-"}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${member.isVerified === true || member.isVerified === "true"
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-100"
                        : "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-100"
                        }`}
                    >
                      <span className="h-2 w-2 rounded-full bg-current" />
                      {member.isVerified === true || member.isVerified === "true" ? "Verified" : "Pending"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm font-medium text-slate-700 dark:text-slate-100">{member.role || "-"}</td>
                  <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-200">{renderPermissions(member.permissions)}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      {/* View Button */}
                      <button
                        type="button"
                        onClick={() => handleViewMember(member)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-all duration-200 ${isLocked
                          ? "pointer-events-none bg-slate-400 dark:bg-slate-600"
                          : "bg-sky-500 hover:bg-sky-600 dark:bg-sky-600 dark:hover:bg-sky-700"
                          }`}
                        aria-label="Lihat detail member"
                      >
                        <i className="material-symbols-outlined text-[16px]">visibility</i>
                        Lihat
                      </button>

                      {/* Edit Button */}
                      <button
                        type="button"
                        onClick={() => handleEditMember(member.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-all duration-200 ${isLocked
                          ? "pointer-events-none bg-slate-400 dark:bg-slate-600"
                          : "bg-amber-500 hover:bg-amber-600 dark:bg-amber-600 dark:hover:bg-amber-700"
                          }`}
                        disabled={isLocked}
                        aria-label="Edit member"
                      >
                        <i className="material-symbols-outlined text-[16px]">edit</i>
                        Edit
                      </button>

                      {/* Delete Button */}
                      <button
                        type="button"
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-all duration-200 ${isLocked || deletingId === member.id
                          ? "pointer-events-none bg-slate-400 dark:bg-slate-600"
                          : "bg-rose-500 hover:bg-rose-600 dark:bg-rose-600 dark:hover:bg-rose-700"
                          }`}
                        onClick={() => handleDeleteMember(member.id)}
                        disabled={isLocked || deletingId === member.id}
                        aria-label="Hapus member"
                      >
                        {deletingId === member.id ? (
                          <i className="material-symbols-outlined animate-spin text-[16px]">progress_activity</i>
                        ) : (
                          <i className="material-symbols-outlined text-[16px]">delete</i>
                        )}
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {paginatedMembers.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-sm text-slate-500 dark:text-slate-300">
                    {isLocked ? "Access denied" : "No members found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 dark:border-[#1f2a44] px-6 py-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Menampilkan <span className="font-semibold text-slate-900 dark:text-white">{paginatedMembers.length}</span> dari <span className="font-semibold text-slate-900 dark:text-white">{searchedMembers.length}</span> anggota
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1 || isLocked}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-[#1f2a44] text-slate-700 dark:text-slate-200 transition hover:bg-primary-50 hover:text-primary-600 hover:border-primary-200 dark:hover:bg-primary-500/10 dark:hover:border-primary-400/50 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-slate-700 disabled:hover:border-slate-200"
            >
              <i className="material-symbols-outlined text-lg">chevron_left</i>
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                let pageNum: number;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    disabled={isLocked}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-semibold transition ${currentPage === pageNum
                      ? "bg-primary-600 text-white shadow-sm"
                      : "border border-slate-200 dark:border-[#1f2a44] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#132037]"
                      }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages || totalPages === 0 || isLocked}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-[#1f2a44] text-slate-700 dark:text-slate-200 transition hover:bg-primary-50 hover:text-primary-600 hover:border-primary-200 dark:hover:bg-primary-500/10 dark:hover:border-primary-400/50 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-slate-700 disabled:hover:border-slate-200"
            >
              <i className="material-symbols-outlined text-lg">chevron_right</i>
            </button>
          </div>
        </div>
      </div>

      {selectedMember && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-900/10 ring-1 ring-black/5 dark:border-[#1f2a44] dark:bg-[#0f172a] dark:ring-white/5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-primary-600 dark:text-primary-200">Detail Member</p>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{selectedMember.name || `${selectedMember.firstName || "-"} ${selectedMember.lastName || ""}`.trim() || "-"}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-300">ID: {selectedMember.id}</p>
              </div>
              <button
                type="button"
                onClick={handleCloseDetail}
                className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-300 dark:hover:bg-[#132037]"
                aria-label="Tutup detail"
              >
                <i className="material-symbols-outlined">close</i>
              </button>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-[#1f2a44] dark:bg-[#111b2f]">
                <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Email</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{selectedMember.email || "-"}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-[#1f2a44] dark:bg-[#111b2f]">
                <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Status</p>
                <span
                  className={`mt-1 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${selectedMember.isVerified === true || selectedMember.isVerified === "true"
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-100"
                    : "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-100"
                    }`}
                >
                  <span className="h-2 w-2 rounded-full bg-current" />
                  {selectedMember.isVerified === true || selectedMember.isVerified === "true" ? "Verified" : "Pending"}
                </span>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-[#1f2a44] dark:bg-[#111b2f]">
                <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Role</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{selectedMember.role || "-"}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-[#1f2a44] dark:bg-[#111b2f]">
                <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Company</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{companyNameFromApi || companyIdFromMe || "-"}</p>
              </div>
              <div className="md:col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-[#1f2a44] dark:bg-[#111b2f]">
                <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Permissions</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{renderPermissions(selectedMember.permissions)}</p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={handleCloseDetail}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-[#1f2a44] dark:text-slate-200 dark:hover:bg-[#132037]"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => handleEditMember(selectedMember.id)}
                className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-500"
                disabled={isLocked}
              >
                Edit Member
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemberList;
