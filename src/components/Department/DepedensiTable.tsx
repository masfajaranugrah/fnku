"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import axios from "axios";
import Swal from "sweetalert2";

interface Depedensi {
  id: string;
  name?: string;
  description: string;
}

const DepartmentTable: React.FC = () => {
  const [members, setMembers] = useState<Depedensi[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 10;

  const [permissions, setPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [denied, setDenied] = useState(false);

  // =====================================================
  // LOAD PERMISSIONS + DATA DEPEDENSI
  // =====================================================
  useEffect(() => {
    const loadPageData = async () => {
      try {
        const aksesRes = await axios.get("/api/akses");
        const userPermissions = aksesRes?.data?.paketData?.data?.permissions ?? [];
        setPermissions(userPermissions);

        if (!userPermissions.includes("GET_DEPENDENSI")) {
          setDenied(true);
          setLoading(false);
          return;
        }

        const depRes = await axios.get("/api/department");
        const data =
          Array.isArray(depRes.data)
            ? depRes.data
            : depRes.data.data || depRes.data.members || depRes.data || [];

        setMembers(Array.isArray(data) ? data : []);
        setLoading(false);
      } catch (err) {
        setLoading(false);
      }
    };

    loadPageData();
  }, []);

  // =====================================================
  // SEARCH HANDLER
  // =====================================================
  const searchedMembers = members.filter((m) =>
    `${m.name || ""} ${m.description || ""}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  // =====================================================
  // PAGINATION
  // =====================================================
  const totalPages = Math.ceil(searchedMembers.length / productsPerPage);
  const paginatedMembers = searchedMembers.slice(
    (currentPage - 1) * productsPerPage,
    currentPage * productsPerPage
  );

  // =====================================================
  // DELETE HANDLER DENGAN SWEETALERT2
  // =====================================================
  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: "Apakah Anda yakin?",
      text: "Data yang dihapus tidak dapat dikembalikan!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Ya, hapus!",
      cancelButtonText: "Batal",
    });

    if (result.isConfirmed) {
      try {
        // DELETE API request
        await axios.delete(`/api/department/${id}`);

        // UPDATE STATE
        setMembers((prev) => prev.filter((m) => m.id !== id));

        Swal.fire("Terhapus!", "Department berhasil dihapus.", "success");
      } catch (err) {
        Swal.fire("Gagal!", "Gagal menghapus department.", "error");
      }
    }
  };

  if (loading) {
    return <p className="text-center text-gray-500">Loading...</p>;
  }

  return (
    <div className="relative trezo-card bg-white dark:bg-[#0c1427] mb-[25px] p-[20px] md:p-[25px] rounded-md">
      {/* Overlay akses ditolak */}
      {denied && (
        <div className="absolute inset-0 z-20 flex items-center justify-center">
          <div className="absolute inset-0 backdrop-blur-sm"></div>
          <div className="relative p-10 rounded-md text-center max-w-md mx-auto bg-white dark:bg-[#0c1427] shadow-lg">
            <div className="w-20 h-20 flex items-center justify-center mb-4 mx-auto">
              <i className="material-symbols-outlined text-5xl text-gray-700 dark:text-gray-300">lock</i>
            </div>
            <h3 className="text-xl font-semibold mb-2 text-gray-800 dark:text-gray-100">Akses Ditolak</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm">
              Paket Anda tidak memiliki izin untuk fitur ini.
              <br /> Silakan upgrade paket untuk membuka akses.
            </p>
            <a href="/langganan" className="px-5 py-2 bg-primary-500 text-white rounded hover:bg-primary-600 transition">Upgrade Paket</a>
          </div>
        </div>
      )}

      {/* CONTENT */}
      <div className="trezo-tabs products-tabs">
        {/* Header + Search */}
        <div className="trezo-card-header mb-[20px] md:mb-[25px] sm:flex items-center justify-between">
          <div className="trezo-card-title">
            <form className="relative sm:w-[265px]">
              <label className="leading-none absolute left-[13px] text-black dark:text-white mt-px top-1/2 -translate-y-1/2">
                <i className="material-symbols-outlined !text-[20px]">search</i>
              </label>
              <input
                type="text"
                placeholder="Search department..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-gray-50 border border-gray-50 h-[36px] text-xs rounded-md w-full block text-black pl-[38px] pr-[13px] placeholder:text-gray-500 outline-0 dark:bg-[#15203c] dark:text-white dark:border-[#15203c]"
              />
            </form>
          </div>

          <div className="trezo-card-subtitle mt-[15px] sm:mt-0">
            <Link
              href="/department/add-department/"
              className="group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-xl border border-primary-500 bg-gradient-to-r from-primary-600 via-primary-500 to-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary-500/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary-500/40 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:ring-offset-2 dark:border-primary-400/50 dark:shadow-primary-500/20 dark:hover:shadow-primary-500/30 dark:focus:ring-primary-500/50 dark:focus:ring-offset-[#0c1427]"
            >
              {/* Shine effect */}
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full"></span>

              {/* Icon with container */}
              <span className="relative flex h-6 w-6 items-center justify-center rounded-lg bg-white/20 transition-all duration-300 group-hover:scale-110 group-hover:bg-white/30">
                <i className="material-symbols-outlined text-lg">add</i>
              </span>

              <span className="relative">Tambah Department</span>
            </Link>
          </div>
        </div>

        {/* TABLE */}
        <div className="table-responsive overflow-x-auto">
          <table className="w-full">
            <thead className="text-black dark:text-white">
              <tr>
                {["No", "Name", "Description", "Action"].map((header, i) => (
                  <th key={i} className="font-medium text-left px-[20px] py-[11px] bg-gray-50 dark:bg-[#15203c]">{header}</th>
                ))}
              </tr>
            </thead>

            <tbody className="text-black dark:text-white">
              {paginatedMembers.map((member, idx) => (
                <tr key={member.id}>
                  <td className="px-[20px] py-[15px] border-b border-gray-100 dark:border-[#172036]">{(currentPage - 1) * productsPerPage + idx + 1}</td>
                  <td className="px-[20px] py-[15px] border-b border-gray-100 dark:border-[#172036]">{member.name || "-"}</td>
                  <td className="px-[20px] py-[15px] border-b border-gray-100 dark:border-[#172036]">{member.description || "-"}</td>
                  <td className="px-[20px] py-[15px] border-b border-gray-100 dark:border-[#172036]">
                    <div className="flex items-center gap-2">
                      {/* Edit Button */}
                      <Link
                        href={`/department/${member.id}/edit-department/`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white transition-all duration-200 hover:bg-amber-600 dark:bg-amber-600 dark:hover:bg-amber-700"
                      >
                        <i className="material-symbols-outlined text-[16px]">edit</i>
                        Edit
                      </Link>

                      {/* Delete Button */}
                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white transition-all duration-200 hover:bg-rose-600 dark:bg-rose-600 dark:hover:bg-rose-700"
                        onClick={() => handleDelete(member.id)}
                      >
                        <i className="material-symbols-outlined text-[16px]">delete</i>
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {paginatedMembers.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-6 text-gray-500 dark:text-gray-400">
                    No department found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 dark:border-[#1f2a44] px-6 py-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Menampilkan <span className="font-semibold text-slate-900 dark:text-white">{paginatedMembers.length}</span> dari <span className="font-semibold text-slate-900 dark:text-white">{searchedMembers.length}</span> departemen
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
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
              disabled={currentPage === totalPages || totalPages === 0}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-[#1f2a44] text-slate-700 dark:text-slate-200 transition hover:bg-primary-50 hover:text-primary-600 hover:border-primary-200 dark:hover:bg-primary-500/10 dark:hover:border-primary-400/50 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-slate-700 disabled:hover:border-slate-200"
            >
              <i className="material-symbols-outlined text-lg">chevron_right</i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DepartmentTable;
