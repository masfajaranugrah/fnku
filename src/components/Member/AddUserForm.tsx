"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import PasswordInput from "./PasswordInput";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";

interface Role { id: string; name: string; }
interface Department { id: string; name: string; }

const AddUserForm: React.FC = () => {
  const router = useRouter();
  const [roles, setRoles] = useState<Role[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [denied, setDenied] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    roleId: "",
    departmentId: "",
  });

  useEffect(() => {
    const loadAccessAndData = async () => {
      try {
        const aksesRes = await axios.get("/api/akses");
        const userPermissions = aksesRes?.data?.paketData?.data?.permissions ?? [];
        if (!userPermissions.includes("POST_MEMBER")) {
          setDenied(true);
          return;
        }


        const [rolesRes, depRes] = await Promise.all([
          axios.get("/api/roles", { withCredentials: true }),
          axios.get("/api/department", { withCredentials: true }),
        ]);


        // Handle roles
        setRoles(rolesRes.data ?? []);

        // Handle departments dengan berbagai kemungkinan struktur response
        const deptData = depRes.data?.data ?? depRes.data ?? [];
        const deptList = Array.isArray(deptData) ? deptData : [];
        setDepartments(deptList);
      } catch (err) {
        setIsLocked(true);
      }
    };

    loadAccessAndData();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked || denied) return;

    const { firstName, email, password, roleId, departmentId } = formData;


    if (!firstName || !email || !password || !roleId || !departmentId) {
      const missingFields = [];
      if (!firstName) missingFields.push("First Name");
      if (!email) missingFields.push("Email");
      if (!password) missingFields.push("Password");
      if (!roleId) missingFields.push("Role");
      if (!departmentId) missingFields.push("Department");
      toast.error(`Field wajib diisi: ${missingFields.join(", ")}`);
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post("/api/auth/register-member", formData, { withCredentials: true });
      if (res.data.status === "error") throw new Error(res.data.message);

      toast.success("Member berhasil ditambahkan!");

      // Delay sedikit agar toast sempat muncul
      setTimeout(() => {
        router.push("/members/team-members/");
      }, 800);

    } catch (err: any) {
      const errorMsg = err?.response?.data?.error || err?.message || "Gagal menambah member";
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }


  };

  return (<div className="relative"> <Toaster position="top-right" />
    {denied && (<div className="absolute inset-0 z-20 flex items-center justify-center"> <div className="absolute inset-0 backdrop-blur-sm"></div> <div className="relative p-10 rounded-md text-center max-w-md mx-auto bg-white dark:bg-[#0c1427] shadow-lg"> <i className="material-symbols-outlined text-5xl mb-4 text-gray-700 dark:text-gray-300">lock</i> <h3 className="text-xl font-semibold mb-2 text-gray-800 dark:text-gray-100">Akses Ditolak</h3> <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm">Paket Anda tidak memiliki izin untuk fitur ini.</p> <a href="/langganan" className="px-5 py-2 bg-primary-500 text-white rounded hover:bg-primary-600 transition">Upgrade Paket</a> </div> </div>
    )}


    <form onSubmit={handleSubmit} className="trezo-card bg-white dark:bg-[#0c1427] p-8 rounded-xl shadow-md space-y-6">
      <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Tambah Pengguna Baru</h3>

      <div className="grid sm:grid-cols-2 gap-6">
        {/* First Name */}
        <div className="flex flex-col space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">First Name</label>
          <input type="text" name="firstName" placeholder="First Name" value={formData.firstName} onChange={handleChange} disabled={isLocked}
            className="h-14 rounded-xl border border-gray-200 dark:border-gray-700 px-4 w-full focus:ring-2 focus:ring-primary-500 outline-none" />
        </div>

        {/* Last Name */}
        <div className="flex flex-col space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Last Name</label>
          <input type="text" name="lastName" placeholder="Last Name" value={formData.lastName} onChange={handleChange} disabled={isLocked}
            className="h-14 rounded-xl border border-gray-200 dark:border-gray-700 px-4 w-full focus:ring-2 focus:ring-primary-500 outline-none" />
        </div>

        {/* Email */}
        <div className="flex flex-col space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
          <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} disabled={isLocked}
            className="h-14 rounded-xl border border-gray-200 dark:border-gray-700 px-4 w-full focus:ring-2 focus:ring-primary-500 outline-none" />
        </div>

        {/* Password */}
        <div className="flex flex-col space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
          <PasswordInput value={formData.password} onChange={handleChange} />
        </div>
      </div>

      {/* Role */}
      <div className="flex flex-col space-y-2">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Role</label>
        <select name="roleId" value={formData.roleId} onChange={handleChange} disabled={isLocked}
          className="h-14 w-full rounded-xl border border-gray-200 dark:border-gray-700 px-4 focus:ring-2 focus:ring-primary-500 outline-none">
          <option value="">Pilih Role</option>
          {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </div>

      {/* Department */}
      <div className="flex flex-col space-y-2">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Department</label>
        <select name="departmentId" value={formData.departmentId} onChange={handleChange} disabled={isLocked}
          className="h-14 w-full rounded-xl border border-gray-200 dark:border-gray-700 px-4 focus:ring-2 focus:ring-primary-500 outline-none">
          <option value="">Pilih Department</option>
          {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>

      <button type="submit" disabled={loading || isLocked}
        className="w-full h-14 bg-primary-500 text-white rounded-xl font-semibold hover:bg-primary-600 transition">
        {loading ? "Loading..." : "Tambah User"}
      </button>
    </form>
  </div>


  );
};

export default AddUserForm;
