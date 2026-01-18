"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import PasswordInput from "./PasswordInput";
import { useRouter } from "next/navigation";

interface EditUserFormProps {
  userId: string;
}

interface Role {
  id: string;
  name: string;
}

interface Department {
  id: string;
  name: string;
}

const EditUserForm: React.FC<EditUserFormProps> = ({ userId }) => {
  const router = useRouter();

  const [roles, setRoles] = useState<Role[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [denied, setDenied] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    roleId: "",
    departmentId: "",
  });

  // ======================================================
  // LOAD DATA
  // ======================================================
  useEffect(() => {
    if (!userId) return;

    const loadData = async () => {
      try {
        setLoadingData(true);

        // Check Permission
        const aksesRes = await axios.get("/api/akses", { withCredentials: true });
        const userPermissions = aksesRes?.data?.paketData?.data?.permissions ?? [];
        setPermissions(userPermissions);

        if (!userPermissions.includes("EDIT_MEMBER")) {
          setDenied(true);
          return;
        }

        // Fetch roles
        const rolesRes = await axios.get("/api/roles", { withCredentials: true });
        setRoles(Array.isArray(rolesRes.data) ? rolesRes.data : rolesRes.data.data || []);

        // Fetch departments
        const depRes = await axios.get("/api/department", { withCredentials: true });
        setDepartments(Array.isArray(depRes.data) ? depRes.data : depRes.data.data || []);

        // Fetch user data
        const userRes = await axios.get(`/api/member/${userId}`, { withCredentials: true });
        const u = userRes?.data?.data?.data;

        setFormData({
          firstName: u?.firstName || "",
          lastName: u?.lastName || "",
          email: u?.email || "",
          password: "",
          roleId: u?.roleId || "",
          departmentId: u?.departmentId || "",
        });

      } catch (err) {
        toast.error("Gagal memuat data user");
      } finally {
        setLoadingData(false);
      }
    };

    loadData();
  }, [userId]);

  // ======================================================
  // HANDLE CHANGE
  // ======================================================
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ======================================================
  // HANDLE SUBMIT
  // ======================================================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!formData.firstName || !formData.lastName || !formData.roleId || !formData.departmentId) {
        toast.error("Semua field wajib diisi!");
        setLoading(false);
        return;
      }

      const payload =
        formData.password.trim() === ""
          ? {
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            roleId: formData.roleId,
            departmentId: formData.departmentId,
          }
          : formData;

      const res = await axios.put(`/api/member/${userId}`, payload, {
        withCredentials: true,
      });

      if (res.data.status === "error") {
        toast.error("Gagal update user");
      } else {
        toast.success("User berhasil diperbarui!");

        // Delay sedikit agar toast sempat muncul
        setTimeout(() => {
          router.push("/members/team-members/");
        }, 800);

      }
    } catch (err) {
      toast.error("Terjadi kesalahan saat update");
    } finally {
      setLoading(false);
    }
  };

  // ======================================================
  // RENDER
  // ======================================================

  if (denied) {
    return (
      <div className="p-10 text-center bg-white dark:bg-[#0c1427] rounded-xl shadow-md">
        <i className="material-symbols-outlined text-6xl mb-4 text-red-500">lock</i>
        <h3 className="text-xl font-semibold">Akses Ditolak</h3>
        <p className="text-gray-500">Tidak ada izin EDIT_MEMBER</p>
      </div>
    );
  }

  if (loadingData) {
    return (
      <div className="p-10 text-center bg-white dark:bg-[#0c1427] rounded-xl shadow-md animate-pulse">
        <p className="text-gray-600 dark:text-gray-300">Loading data user...</p>
      </div>
    );
  }

  return (
    <>
      <Toaster position="top-right" />

      <form onSubmit={handleSubmit}>
        <div className="trezo-card bg-white dark:bg-[#0c1427] p-8 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-800">

          <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-8 tracking-wide">
            Edit User
          </h2>

          <div className="grid sm:grid-cols-2 gap-6">

            {/* FIRST NAME */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">First Name</label>
              <input
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                className="border border-gray-300 dark:border-gray-700 rounded-xl px-4 h-14 bg-white dark:bg-[#0f1529] focus:ring-2 focus:ring-primary-500 outline-none transition"
              />
            </div>

            {/* LAST NAME */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Last Name</label>
              <input
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                className="border border-gray-300 dark:border-gray-700 rounded-xl px-4 h-14 bg-white dark:bg-[#0f1529] focus:ring-2 focus:ring-primary-500 outline-none transition"
              />
            </div>

            {/* EMAIL */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Email</label>
              <input
                name="email"
                onChange={handleChange}
                value={formData.email}
                className="border border-gray-300 dark:border-gray-700 rounded-xl px-4 h-14 bg-white dark:bg-[#0f1529] focus:ring-2 focus:ring-primary-500 outline-none transition"
              />
            </div>


            {/* ROLE */}
            <div className="flex flex-col gap-2 sm:col-span-2">
              <label className="text-sm font-medium">Role</label>
              <select
                name="roleId"
                value={formData.roleId}
                onChange={handleChange}
                className="border border-gray-300 dark:border-gray-700 rounded-xl px-4 h-14 bg-white dark:bg-[#0f1529] focus:ring-2 focus:ring-primary-500 outline-none transition"
              >
                <option value="">Pilih Role</option>
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>

            {/* DEPARTMENT */}
            <div className="flex flex-col gap-2 sm:col-span-2">
              <label className="text-sm font-medium">Department</label>
              <select
                name="departmentId"
                value={formData.departmentId}
                onChange={handleChange}
                className="border border-gray-300 dark:border-gray-700 rounded-xl px-4 h-14 bg-white dark:bg-[#0f1529] focus:ring-2 focus:ring-primary-500 outline-none transition"
              >
                <option value="">Pilih Department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* BUTTON */}
          <div className="mt-10">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-600 hover:bg-primary-700 text-white py-4 rounded-xl font-semibold shadow-lg transition disabled:opacity-50"
            >
              {loading ? "Updating..." : "Update User"}
            </button>
          </div>



        </div>
      </form>
    </>
  );
};

export default EditUserForm;
