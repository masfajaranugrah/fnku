"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { ChevronDown, ChevronUp, Check } from "lucide-react";

interface Package {
  id: string;
  name: string;
  price: number;
  permissions: string[];
}

// Kategori permissions berdasarkan modul (Company di-hide)
const PERMISSION_CATEGORIES: Record<string, { label: string; icon: string; keywords: string[] }> = {
  member: { label: "Member", icon: "👥", keywords: ["MEMBER"] },
  role: { label: "Role", icon: "🔐", keywords: ["ROLE", "HIERARCHY"] },
  permission: { label: "Permission", icon: "🔑", keywords: ["PERMISSION"] },
  department: { label: "Department", icon: "🏢", keywords: ["DEPARTMENT", "DEPENDENSI"] },
  absensi: { label: "Absensi", icon: "📋", keywords: ["ABSENSI", "AUTO_ABSENSI", "REMINDER", "INTEGRATION"] },
  sprint: { label: "Sprint", icon: "🏃", keywords: ["SPRINT", "ANALYTICS"] },
  standup: { label: "Standup", icon: "📝", keywords: ["STANDUP"] },
  kpi: { label: "KPI", icon: "📊", keywords: ["KPI", "DASHBOARD", "TARGET", "GRAPH"] },
  laporan: { label: "Laporan", icon: "📄", keywords: ["LAPORAN", "EXPORT", "CETAK", "CUSTOM"] },
  catatan: { label: "Catatan", icon: "📒", keywords: ["CATATAN", "TAG", "SHARE", "HISTORY"] },
  langganan: { label: "Langganan", icon: "💳", keywords: ["LANGGANAN", "BILLING", "INVOICE"] },
  settings: { label: "Settings", icon: "⚙️", keywords: ["SETTINGS", "CONFIGURATION"] },
  workflow: { label: "Workflow", icon: "🔄", keywords: ["WORKFLOW"] },
};

// Permissions yang di-hide (tidak ditampilkan)
const HIDDEN_PERMISSIONS = ["GET_COMPANY", "GET_COMPANY_BY_ID", "EDIT_PACKAGE", "COMPANY", "PACKAGE"];

// Fungsi untuk mengelompokkan permissions
const groupPermissions = (permissions: string[]) => {
  const grouped: Record<string, string[]> = {};

  // Filter permissions yang di-hide
  const filteredPerms = permissions.filter(
    (perm) => !HIDDEN_PERMISSIONS.some((hidden) => perm.toUpperCase().includes(hidden))
  );

  filteredPerms.forEach((perm) => {
    for (const [key, category] of Object.entries(PERMISSION_CATEGORIES)) {
      if (category.keywords.some((keyword) => perm.toUpperCase().includes(keyword))) {
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(perm);
        break;
      }
    }
  });

  return grouped;
};

// Format nama permission agar lebih readable
const formatPermission = (perm: string) => {
  return perm
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

const Langganan = () => {
  const router = useRouter();
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        const res = await axios.get("/api/paket");
        if (Array.isArray(res.data)) {
          setPackages(res.data);
        } else {
          console.warn("Unexpected response format:", res.data);
        }
      } catch (error) {
      } finally {
        setLoading(false);
      }
    };

    fetchPackages();
  }, []);

  const handleSelectPackage = (pkgId: string) => {
    router.push(`/langganan/${pkgId}`);
  };

  const toggleExpand = (pkgId: string) => {
    setExpandedCards((prev) => ({
      ...prev,
      [pkgId]: !prev[pkgId],
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Loading packages...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-5">
      {packages
        .filter((p) => p.name.toLowerCase() !== "free")
        .map((p) => {
          const groupedPermissions = groupPermissions(p.permissions);
          const categoryKeys = Object.keys(groupedPermissions);

          return (
            <div
              key={p.id}
              className="p-6 rounded-2xl border backdrop-blur-sm bg-white/90 dark:bg-[#0c1427]/80 shadow-md hover:shadow-xl transition-all duration-300 border-gray-200 dark:border-[#1d2539] flex flex-col"
            >
              <h3 className="text-xl font-bold mb-2 text-black dark:text-white text-center">
                {p.name}
              </h3>
              <p className="text-4xl font-extrabold text-primary-500 text-center mb-4">
                Rp. {p.price.toLocaleString("id-ID")}
              </p>
              <p className="text-center mb-5 text-gray-600 dark:text-gray-300">
                {categoryKeys.length} modul • {p.permissions.length} fitur
              </p>

              <div className="mb-4 flex-grow">
                {/* Tampilkan kategori sebagai badge sederhana */}
                <div className="flex flex-wrap gap-2 justify-center">
                  {categoryKeys.map((catKey) => {
                    const category = PERMISSION_CATEGORIES[catKey] || { label: "Lainnya", icon: "📦" };

                    return (
                      <div
                        key={catKey}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-[#1f2a44] text-gray-700 dark:text-gray-300 text-sm"
                      >
                        <span>{category.icon}</span>
                        <span className="font-medium">{category.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                onClick={() => handleSelectPackage(p.id)}
                className="w-full text-center py-3 rounded-lg font-semibold bg-primary-500 text-white hover:bg-primary-600 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                Pilih Paket
              </button>
            </div>
          );
        })}
    </div>
  );
};

export default Langganan;
