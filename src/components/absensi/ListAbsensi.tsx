"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import ExportButton from "@/components/Export/ExportButton";
import { exportToPDF, exportToExcel, absensiColumns } from "@/utils/exportUtils";
import Image from "next/image";

interface User {
  id: string;
  firstName: string;
  lastName?: string;
}

interface Absensi {
  id: string;
  userId: string;
  user?: User;
  tanggal: string;
  waktuMasuk: string;
  waktuKeluar: string | null;
  type: string;
  keterangan?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  foto?: string | null;
}

const ListAbsensi: React.FC = () => {
  const [absensi, setAbsensi] = useState<Absensi[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  // Permission states
  const [permissions, setPermissions] = useState<string[]>([]);
  const [denied, setDenied] = useState(false);

  // Roles lock state (jaga-jaga)
  const [roles, setRoles] = useState([]);
  const [isLocked, setIsLocked] = useState(false);
  const [lockMessage, setLockMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [memberMap, setMemberMap] = useState<Record<string, User>>({});

  // ======================================================
  // 🔥 CEK AKSES USER + FETCH ROLES
  // ======================================================
  useEffect(() => {
    const loadAccess = async () => {
      try {
        const aksesRes = await axios.get("/api/akses");
        const userPermissions =
          aksesRes?.data?.paketData?.data?.permissions ?? [];

        setPermissions(userPermissions);

        if (!userPermissions.includes("POST_MEMBER")) {
          setDenied(true);
          return;
        }

        const res = await axios.get("/api/roles", { withCredentials: true });

        if (res.data.status === "error") {
          setIsLocked(true);
          setLockMessage(res.data.message || "Upgrade paket");
          return;
        }

        const data = Array.isArray(res.data)
          ? res.data
          : res.data.data || [];

        setRoles(data);
      } catch (error) {
        setIsLocked(true);
        setLockMessage("Terjadi kesalahan server");
      }
    };

    loadAccess();
  }, []);

  // ======================================================
  // 🔥 FETCH ABSENSI
  // ======================================================
  useEffect(() => {
    const fetchAbsensi = async () => {
      try {
        setLoading(true);
        const res = await axios.get("/api/absensi");
        const data = Array.isArray(res.data?.data) ? res.data.data : [];
        setAbsensi(data);

        // Fetch User Info
        const userIds = Array.from(new Set(data.map((item: any) => item.userId as string)));
        const memberResults = await Promise.all(
          userIds.map(async (id) => {
            try {
              const res = await axios.get(`/api/member/${id}`);
              return { id: id as string, member: res.data.data?.data || res.data.data };
            } catch {
              return { id: id as string, member: { id: id as string, firstName: "Unknown" } };
            }
          })
        );
        const memberMapObj: Record<string, User> = {};
        memberResults.forEach((item: any) => {
          memberMapObj[item.id as string] = item.member;
        });
        setMemberMap(memberMapObj);

      } catch (error) {
        setAbsensi([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAbsensi();
  }, []);

  // ======================================================
  // 🔍 FILTER SEARCH
  // ======================================================
  const filtered = absensi.filter((a) => {
    const nama = memberMap[a.userId]?.firstName || a.user?.firstName || a.userId;
    return `${nama} ${a.tanggal} ${a.type}`.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginated = filtered.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Reset ke halaman 1 saat search berubah
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  // ======================================================
  // 📤 EXPORT FUNCTIONS
  // ======================================================
  const exportData = filtered.map((a) => ({
    nama: memberMap[a.userId]?.firstName || a.user?.firstName || "-",
    tanggal: a.tanggal,
    waktuMasuk: a.waktuMasuk,
    waktuKeluar: a.waktuKeluar || "-",
    type: a.type,
    keterangan: a.keterangan || "-",
    lokasi: a.latitude && a.longitude ? `${a.latitude}, ${a.longitude}` : "-",
  }));

  const handleExportPDF = () => {
    exportToPDF(exportData, absensiColumns, "Laporan Absensi", "laporan-absensi");
  };

  const handleExportExcel = () => {
    exportToExcel(exportData, absensiColumns, "Absensi", "laporan-absensi");
  };

  return (
    <div className="relative trezo-card bg-white dark:bg-[#0c1427] mb-[25px] p-[20px] md:p-[25px] rounded-md">

      {/* SECTION: PERMISSION DENIED */}
      {denied && (
        <div className="absolute inset-0 z-20 flex items-center justify-center">
          <div className="absolute inset-0 backdrop-blur-sm"></div>
          <div className="relative p-10 rounded-md text-center max-w-md mx-auto">
            <i className="material-symbols-outlined text-5xl mb-4 text-gray-600 dark:text-gray-300">
              lock
            </i>
            <h3 className="text-xl font-semibold mb-2">Akses Ditolak</h3>
            <p className="text-gray-500 text-sm mb-4">
              Paket Anda tidak memiliki izin untuk fitur ini.
            </p>
            <a href="/langganan" className="px-5 py-2 bg-primary-500 text-white rounded">Upgrade Paket</a>
          </div>
        </div>
      )}

      {/* HEADER: SEARCH + EXPORT */}
      <div className="trezo-card-header mb-[20px] md:mb-[25px] flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <input
          type="text"
          placeholder="Cari userId atau tanggal..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="bg-gray-50 border h-[36px] rounded-md w-full sm:max-w-[300px] px-3 text-black dark:bg-[#15203c] dark:text-white"
        />
        <ExportButton
          onExportPDF={handleExportPDF}
          onExportExcel={handleExportExcel}
          disabled={filtered.length === 0}
        />
      </div>

      {/* TABLE */}
      <div className="table-responsive overflow-x-auto">
        <table className="w-full text-black dark:text-white text-sm">
          <thead className="bg-gray-50 dark:bg-[#15203c]">
            <tr>
              <th className="px-4 py-3 text-left">Nama</th>
              <th className="px-4 py-3 text-left">Tanggal</th>
              <th className="px-4 py-3 text-left">Masuk</th>
              <th className="px-4 py-3 text-left">Keluar</th>
              <th className="px-4 py-3 text-left">Type</th>
              <th className="px-4 py-3 text-left">Keterangan</th>
              <th className="px-4 py-3 text-left">Lokasi</th>
              <th className="px-4 py-3 text-left">Foto</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="text-center py-6">
                  Loading...
                </td>
              </tr>
            ) : paginated.length > 0 ? (
              paginated.map((a) => (
                <tr
                  key={a.id}
                  className="border-b border-gray-100 dark:border-[#172036] hover:bg-gray-50 dark:hover:bg-[#15203c] transition"
                >
                  <td className="px-4 py-3 font-medium">
                    {memberMap[a.userId]?.firstName || a.user?.firstName || "-"}
                  </td>
                  <td className="px-4 py-3">{a.tanggal}</td>
                  <td className="px-4 py-3">{a.waktuMasuk}</td>
                  <td className="px-4 py-3">{a.waktuKeluar || "-"}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${a.type === "HADIR" ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300" :
                      a.type === "IZIN" ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300" :
                        a.type === "SAKIT" ? "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300" :
                          "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                      }`}>
                      {a.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 max-w-[200px] truncate" title={a.keterangan || "-"}>
                    {a.keterangan || "-"}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {a.latitude && a.longitude ? (
                      <a
                        href={`https://maps.google.com/?q=${a.latitude},${a.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 hover:underline"
                      >
                        📍 Lihat
                      </a>
                    ) : "-"}
                  </td>
                  <td className="px-4 py-3">
                    {a.foto ? (
                      <a
                        href={a.foto}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 hover:underline text-xs"
                      >
                        🖼️ Lihat
                      </a>
                    ) : "-"}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={8}
                  className="text-center py-6 text-gray-500 dark:text-gray-400"
                >
                  Tidak ada data absensi.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      <div className="flex items-center justify-between mt-4">
        <p className="text-sm">
          Menampilkan {paginated.length} dari {filtered.length} data
        </p>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            &lt;
          </button>
          <span>{currentPage}</span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            &gt;
          </button>
        </div>
      </div>
    </div>
  );
};

export default ListAbsensi;
