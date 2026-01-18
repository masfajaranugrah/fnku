"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";

interface Role {
  id: string;
  name: string;
  description: string;
}

interface Permission {
  id: string;
  name: string;
  description: string;
}

type RolePermissionMap = Record<string, Record<string, "yes" | "no">>;

const RolePermissionTable: React.FC = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [activeTab, setActiveTab] = useState<string>("");
  const [rolePermissions, setRolePermissions] = useState<RolePermissionMap>({});
  const [loading, setLoading] = useState(false);
  const [denied, setDenied] = useState(false);

  const normalizeId = (val: any) =>
    val === undefined || val === null ? "" : String(val).toLowerCase().trim();

  // Fetch roles on mount
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const res = await axios.get("/api/roles");
        const data: Role[] = Array.isArray(res.data)
          ? res.data
          : res.data.data || res.data.roles || [];

        // Exclude HR_ADMIN from UI
        const filtered = (data || []).filter((r) => r.name !== "HR_ADMIN");

        if (filtered.length > 0) {
          setRoles(filtered);
          setActiveTab(filtered[0].id);
        } else {
          setRoles([]);
        }
      } catch (error) {
        console.error("Failed to fetch roles:", error);
      }
    };

    fetchRoles();
  }, []);

  // Fetch permissions and user access on mount
  useEffect(() => {
    const loadAccessAndPermissions = async () => {
      try {
        // Fetch user access permissions
        const aksesRes = await axios.get("/api/akses");
        const userPermissions =
          aksesRes?.data?.paketData?.data?.permissions || [];

        if (!userPermissions.includes("POST_MEMBER")) {
          setDenied(true);
          return;
        }

        // Fetch all permissions
        const permRes = await axios.get("/api/permission");
        const data: Permission[] = Array.isArray(permRes.data)
          ? permRes.data
          : permRes.data.data || permRes.data.permissions || [];
        setPermissions(data);
      } catch (error) {
        console.error("Failed to load access or permissions:", error);
      }
    };

    loadAccessAndPermissions();
  }, []);

  const fetchRolePermissions = async (roleId: string) => {
    try {
      const res = await axios.get(
        `/api/role-permission/roles/${roleId}/permissions`
      );
      const permissionData = res.data || [];


      // Handle both: array of strings ["GET_ABSENSI", ...] or array of objects [{permissionId: ...}, ...]
      const assignedPermissions = (Array.isArray(permissionData) ? permissionData : [])
        .map((p: any) => {
          // If it's a string (permission name), use it directly
          if (typeof p === "string") return normalizeId(p);
          // If it's an object, try to get id or name
          return normalizeId(p?.permissionId || p?.permission_id || p?.id || p?.name);
        })
        .filter(Boolean);


      const map: Record<string, "yes" | "no"> = {};
      permissions.forEach((perm) => {
        const permIdNormalized = normalizeId(perm.id);
        const permNameNormalized = normalizeId(perm.name);

        // Check if either the ID or the name matches the assigned permissions
        const isAssigned =
          assignedPermissions.includes(permIdNormalized) ||
          assignedPermissions.includes(permNameNormalized);

        map[perm.id] = isAssigned ? "yes" : "no";
      });

      setRolePermissions((prev) => ({
        ...prev,
        [roleId]: map,
      }));
    } catch (error) {
      // Error handling if needed
    }
  };

  // Fetch role permissions when active tab or permissions change
  useEffect(() => {
    if (!activeTab || permissions.length === 0) return;
    fetchRolePermissions(activeTab);
  }, [activeTab, permissions]);

  const handleTabChange = (roleId: string) => {
    setActiveTab(roleId);
  };

  const handleRadioChange = (
    roleId: string,
    permissionId: string,
    value: "yes" | "no"
  ) => {
    setRolePermissions((prev) => ({
      ...prev,
      [roleId]: {
        ...prev[roleId],
        [permissionId]: value,
      },
    }));
  };

  const handleSave = async (roleId: string) => {
    try {
      setLoading(true);
      const selectedYes = Object.entries(rolePermissions[roleId] || {})
        .filter(([_, value]) => value === "yes")
        .map(([permissionId]) => permissionId);

      await axios.put(
        `/api/role-permission/roles/${roleId}/permissions`,
        { permissionIds: selectedYes },
        { headers: { "Content-Type": "application/json" } }
      );

      // Refresh to reflect saved state
      await fetchRolePermissions(roleId);

      toast.success("Permissions berhasil disimpan!", {
        duration: 3000,
        icon: "✅",
      });
    } catch (error) {
      console.error("Gagal menyimpan permissions:", error);
      toast.error("Gagal menyimpan permissions. Coba lagi.", {
        duration: 4000,
        icon: "❌",
      });
    } finally {
      setLoading(false);
    }
  };

  if (roles.length === 0) {
    return (
      <div className="text-center py-10 text-gray-500 dark:text-gray-400">
        Tidak ada data role ditemukan.
      </div>
    );
  }

  return (
    <div className="relative trezo-card bg-white dark:bg-[#0c1427] p-[20px] md:p-[25px] rounded-md">
      <Toaster position="top-right" />
      {denied && (
        <div className="absolute inset-0 z-20 flex items-center justify-center">
          <div className="absolute inset-0 backdrop-blur-sm"></div>

          <div className="relative p-10 rounded-md text-center max-w-md mx-auto">
            <div className="w-20 h-20 flex items-center justify-center mb-4 mx-auto">
              <i className="material-symbols-outlined text-5xl text-gray-700 dark:text-gray-300">
                lock
              </i>
            </div>

            <h3 className="text-xl font-semibold mb-2 text-gray-800 dark:text-gray-100">
              Akses Ditolak
            </h3>

            <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm">
              Paket Anda tidak memiliki izin untuk fitur ini.
              <br /> Silakan upgrade paket untuk membuka akses.
            </p>

            <a href="/langganan" className="px-5 py-2 bg-primary-500 text-white rounded hover:bg-primary-600 transition">Upgrade Paket</a>
          </div>
        </div>
      )}

      {/* Tabs Header */}
      <div className="flex flex-wrap gap-2 border-b border-gray-200 dark:border-[#172036] mb-5">
        {roles.map((role) => (
          <button
            key={role.id}
            onClick={() => handleTabChange(role.id)}
            className={`px-4 py-2 rounded-t-md font-medium transition-all ${activeTab === role.id
              ? "bg-primary-500 text-white"
              : "bg-gray-100 dark:bg-[#15203c] text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#1a2a4a]"
              }`}
          >
            {role.name}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-4">
        {roles.map(
          (role) =>
            activeTab === role.id && (
              <div key={role.id} className="animate-fadeIn">
                <h2 className="text-xl font-semibold text-primary-500 mb-3">
                  Role: {role.name}
                </h2>
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  {role.description}
                </p>

                {/* Table permission YES/NO */}
                <div className="overflow-x-auto border border-gray-200 dark:border-[#172036] rounded-md">
                  <table className="min-w-full text-left">
                    <thead className="bg-gray-50 dark:bg-[#15203c]">
                      <tr>
                        <th className="p-3 border-b dark:border-[#172036] w-14 text-center">
                          No
                        </th>
                        <th className="p-3 border-b dark:border-[#172036]">
                          Permission Name
                        </th>
                        <th className="p-3 border-b dark:border-[#172036]">
                          Description
                        </th>
                        <th className="p-3 border-b dark:border-[#172036] text-center">
                          Access
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {permissions.map((perm, idx) => (
                        <tr
                          key={perm.id}
                          className="hover:bg-gray-50 dark:hover:bg-[#1b2a4a]"
                        >
                          <td className="p-3 border-b dark:border-[#172036] text-center">
                            {idx + 1}
                          </td>
                          <td className="p-3 border-b dark:border-[#172036]">
                            {perm.name}
                          </td>
                          <td className="p-3 border-b dark:border-[#172036]">
                            {perm.description || "-"}
                          </td>
                          <td className="p-3 border-b dark:border-[#172036] text-center">
                            <div className="flex justify-center gap-4">
                              <label className="flex items-center gap-1">
                                <input
                                  type="radio"
                                  name={`${role.id}-${perm.id}`}
                                  value="yes"
                                  checked={
                                    rolePermissions[role.id]?.[perm.id] ===
                                    "yes"
                                  }
                                  onChange={() =>
                                    handleRadioChange(role.id, perm.id, "yes")
                                  }
                                  className="accent-primary-500"
                                />
                                <span>Yes</span>
                              </label>
                              <label className="flex items-center gap-1">
                                <input
                                  type="radio"
                                  name={`${role.id}-${perm.id}`}
                                  value="no"
                                  checked={
                                    rolePermissions[role.id]?.[perm.id] ===
                                    "no"
                                  }
                                  onChange={() =>
                                    handleRadioChange(role.id, perm.id, "no")
                                  }
                                  className="accent-danger-500"
                                />
                                <span>No</span>
                              </label>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Tombol Save */}
                <div className="mt-5 text-right">
                  <button
                    onClick={() => handleSave(role.id)}
                    disabled={loading}
                    className="px-5 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600 disabled:opacity-50"
                  >
                    {loading ? "Saving..." : "Save Permissions"}
                  </button>
                </div>
              </div>
            )
        )}
      </div>
    </div>
  );
};

export default RolePermissionTable;
