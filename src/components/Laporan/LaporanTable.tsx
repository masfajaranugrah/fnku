"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface CombinedData {
  id: string;
  name: string;
  email: string;
  role: string;
  yesterday?: string;
  today?: string;
  blockers?: string;
  kpiTitle?: string;
  target?: number;
  achieved?: number;
  lastUpdate?: string;
}

export default function Laporan() {
  const [data, setData] = useState<CombinedData[]>([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 10;

  const [permLoading, setPermLoading] = useState(true);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    const loadPermissions = async () => {
      try {
        const res = await axios.get("/api/akses");
        const userPermissions =
          res?.data?.paketData?.data?.permissions ?? [];

        if (!userPermissions.includes("GET_LAPORAN")) {
          setDenied(true);
        }
      } catch (err) {
      } finally {
        setPermLoading(false);
      }
    };
    loadPermissions();
  }, []);

  useEffect(() => {
    const loadData = async () => {
      try {
        const usersRes = await axios.get("/api/member");
        const standupRes = await axios.get("/api/standup");
        const kpiRes = await axios.get("/api/kpi");

        const users = Array.isArray(usersRes.data.data) ? usersRes.data.data : [];
        const standups = Array.isArray(standupRes.data.data) ? standupRes.data.data : [];
        const kpis = Array.isArray(kpiRes.data.data) ? kpiRes.data.data : [];

        const finalResult: CombinedData[] = users.map((user: any) => {
          const userStandup = standups
            .filter((s: any) => s.userId === user.id)
            .sort((a: any, b: any) => new Date(b.date).valueOf() - new Date(a.date).valueOf())[0];

          const userKpi = kpis
            .filter((k: any) => k.userId === user.id)
            .sort((a: any, b: any) => new Date(b.updatedAt).valueOf() - new Date(a.updatedAt).valueOf())[0];

          return {
            id: user.id,
            name: `${user.firstName ?? ""} ${user.lastName ?? ""}`,
            email: user.email,
            role: user.role,
            yesterday: userStandup?.yesterday,
            today: userStandup?.today,
            blockers: userStandup?.blockers,
            kpiTitle: userKpi?.title,
            target: userKpi?.target,
            achieved: userKpi?.achieved,
            lastUpdate: userKpi?.updatedAt,
          };
        });

        setData(finalResult);
      } catch (error) {
      }
    };

    loadData();
  }, []);

  // Filter & Pagination
  const filtered = data.filter((item) =>
    `${item.name} ${item.email} ${item.role}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const paginated = filtered.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  // Tanggal sekarang
  const today = new Date();
  const formattedDate = today.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  // Export Excel
  const exportToExcel = () => {
    const title = [["Laporan Standup & KPI"]];
    const dateRow = [[`Tanggal: ${formattedDate}`]];

    // Buat data baru dengan nomor urut
    const exportData = filtered.map((u, index) => ({
      No: index + 1,
      Name: u.name,
      Email: u.email,
      Role: u.role,
      "Standup (Yesterday)": u.yesterday || "-",
      "Standup (Today)": u.today || "-",
      Kendala: u.blockers || "-",
      "KPI Title": u.kpiTitle || "-",
      Target: u.target || "-",
      Achieved: u.achieved || "-",
      "Last Update": u.lastUpdate ? new Date(u.lastUpdate).toLocaleString() : "-",
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);

    XLSX.utils.sheet_add_aoa(worksheet, title, { origin: 0 as any });
    XLSX.utils.sheet_add_aoa(worksheet, dateRow, { origin: 1 as any });

    worksheet["!merges"] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 10 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 10 } },
    ];

    worksheet["!cols"] = Object.keys(exportData[0] || {}).map(() => ({ wch: 20 }));

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan");
    XLSX.writeFile(workbook, "Laporan-Standup-KPI.xlsx");
  };

  // Export PDF
  const exportToPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(40);
    doc.text("Laporan Standup & KPI", doc.internal.pageSize.getWidth() / 2, 30, { align: "center" });

    doc.setFontSize(20);
    doc.text(`Tanggal: ${formattedDate}`, doc.internal.pageSize.getWidth() / 2, 45, { align: "center" });

    autoTable(doc, {
      startY: 60,
      head: [
        [
          "No",
          "Name",
          "Email",
          "Role",
          "Standup (Yesterday)",
          "Standup (Today)",
          "Kendala",
          "KPI Title",
          "Target",
          "Achieved",
          "Last Update",
        ],
      ],
      body: filtered.map((u, index) => [
        index + 1, // nomor urut
        u.name,
        u.email,
        u.role,
        u.yesterday || "-",
        u.today || "-",
        u.blockers || "-",
        u.kpiTitle || "-",
        u.target || "-",
        u.achieved || "-",
        u.lastUpdate ? new Date(u.lastUpdate).toLocaleString() : "-",
      ]),
      styles: { fontSize: 8 },
    });

    doc.save("Laporan-Standup-KPI.pdf");
  };


  if (permLoading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center p-5 bg-white rounded shadow-md text-gray-500">
        Loading data...
      </div>
    );
  }

  return (
    <div className={`relative p-5 bg-white rounded shadow-md ${denied ? "min-h-[500px]" : ""}`}>
      {/* OVERLAY AKSES */}
      {denied && (
        <div className="absolute inset-0 z-20 flex items-center justify-center rounded-md overflow-hidden">
          <div className="absolute inset-0 backdrop-blur-sm  "></div>
          <div className="relative w-full h-full flex flex-col items-center justify-center">
            <div className="w-full   h-[500px]  rounded-md p-6 sm:p-8 md:p-10 text-center flex flex-col items-center justify-center max-w-lg ">
              <div className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center mb-4 mx-auto bg-gray-50 rounded-full">
                <i className="material-symbols-outlined text-4xl sm:text-5xl text-gray-600">lock</i>
              </div>
              <h3 className="text-lg sm:text-xl font-semibold mb-2 text-gray-800">Akses Ditolak</h3>
              <p className="text-gray-600 mb-4 text-xs sm:text-sm">Paket Anda tidak memiliki izin untuk fitur ini.</p>
              <a href="/langganan" className="px-4 py-2 sm:px-5 sm:py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition text-xs sm:text-sm shadow-lg shadow-blue-600/20">Upgrade Paket</a>
            </div>
          </div>
        </div>
      )}
      <div className="flex gap-3 mb-3">
        <input
          className="border px-3 py-1 rounded w-64"
          placeholder="Search..."
          onChange={(e) => setSearch(e.target.value)}
        />

        <button
          onClick={exportToExcel}
          className="bg-green-600 text-white px-3 py-1 rounded"
        >
          Export Excel
        </button>

        <button
          onClick={exportToPDF}
          className="bg-red-600 text-white px-3 py-1 rounded"
        >
          Export PDF
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="table-auto w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 border">No</th>
              <th className="p-2 border">Name</th>
              <th className="p-2 border">Email</th>
              <th className="p-2 border">Role</th>
              <th className="p-2 border">Standup (Yesterday)</th>
              <th className="p-2 border">Standup (Today)</th>
              <th className="p-2 border">Kendala</th>
              <th className="p-2 border">KPI Title</th>
              <th className="p-2 border">Target</th>
              <th className="p-2 border">Achieved</th>
              <th className="p-2 border">Last Update</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((u, index) => (
              <tr key={u.id}>
                <td className="border p-2">{(currentPage - 1) * perPage + index + 1}</td>
                <td className="border p-2">{u.name}</td>
                <td className="border p-2">{u.email}</td>
                <td className="border p-2">{u.role}</td>
                <td className="border p-2">{u.yesterday || "-"}</td>
                <td className="border p-2">{u.today || "-"}</td>
                <td className="border p-2">{u.blockers || "-"}</td>
                <td className="border p-2">{u.kpiTitle || "-"}</td>
                <td className="border p-2">{u.target || "-"}</td>
                <td className="border p-2">{u.achieved || "-"}</td>
                <td className="border p-2">
                  {u.lastUpdate ? new Date(u.lastUpdate).toLocaleString() : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {filtered.length > perPage && (
        <div className="mt-3 flex gap-2">
          {[...Array(Math.ceil(filtered.length / perPage)).keys()].map((n) => (
            <button
              key={n}
              className={`px-3 py-1 border rounded ${currentPage === n + 1 ? "bg-gray-700 text-white" : ""
                }`}
              onClick={() => setCurrentPage(n + 1)}
            >
              {n + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
