"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface ProfileMenuProps {
  userName?: string;
}

const ProfileMenu: React.FC<ProfileMenuProps> = ({ userName: propUserName }) => {
  const router = useRouter();
  const [active, setActive] = useState<boolean>(false);
  const [userName, setUserName] = useState<string>(propUserName || "User");
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch user data dari /api/me
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const res = await fetch("/api/me");
        if (!res.ok) return;

        const data = await res.json();
        const userData = data?.data?.data || data?.data || data;

        // Ambil firstName dari response
        const firstName = userData?.firstName || userData?.first_name || userData?.name || propUserName || "User";
        setUserName(firstName);
      } catch (error) {
        console.error("Failed to fetch user data:", error);
      }
    };

    fetchUserData();
  }, [propUserName]);

  const getInitials = (name: string): string => {
    const names = name.trim().split(' ');
    if (names.length === 1) {
      return names[0].substring(0, 2).toUpperCase();
    }
    const firstInitial = names[0].charAt(0);
    const lastInitial = names[names.length - 1].charAt(0);
    return (firstInitial + lastInitial).toUpperCase();
  };

  const getAvatarColor = (name: string): string => {
    const colors = [
      'bg-primary-500',
      'bg-emerald-500',
      'bg-violet-500',
      'bg-rose-500',
      'bg-indigo-500',
      'bg-amber-500',
      'bg-cyan-500',
      'bg-teal-500',
    ];
    const charCode = name.charCodeAt(0) + name.charCodeAt(name.length - 1);
    return colors[charCode % colors.length];
  };

  const handleDropdownToggle = () => {
    setActive((prevState) => !prevState);
  };

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        toast.success("Logout berhasil");
        router.push("/");
      } else {
        toast.error("Logout gagal");
      }
    } catch (error) {
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setActive(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const initials = getInitials(userName);
  const avatarColor = getAvatarColor(userName);

  return (
    <div className="relative z-30" ref={dropdownRef}>
      <button
        type="button"
        onClick={handleDropdownToggle}
        className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-xl hover:bg-gray-50 dark:hover:bg-[#1f2a44] transition-all"
      >
        {/* Avatar */}
        <div
          className={`w-9 h-9 rounded-full flex items-center justify-center ${avatarColor} text-white font-semibold text-sm ring-2 ring-white dark:ring-[#0c1427]`}
        >
          {initials}
        </div>

        {/* Name - hidden on mobile */}
        <span className="hidden lg:block text-sm font-medium text-gray-700 dark:text-gray-200 max-w-[100px] truncate">
          {userName}
        </span>

        {/* Arrow */}
        <i className={`material-symbols-outlined !text-lg text-gray-400 transition-transform ${active ? 'rotate-180' : ''}`}>
          expand_more
        </i>
      </button>

      {/* Dropdown */}
      {active && (
        <div className="absolute top-full right-0 mt-2 w-56 bg-white dark:bg-[#0c1427] border border-gray-100 dark:border-[#1f2a44] rounded-xl shadow-xl overflow-hidden z-50">
          {/* Profile Header */}
          <div className="px-4 py-3 border-b border-gray-100 dark:border-[#1f2a44] bg-gray-50 dark:bg-[#111c32]">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${avatarColor} text-white font-semibold`}>
                {initials}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 dark:text-white leading-tight truncate !mb-0">
                  {userName}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-tight !mt-0 !mb-0">
                  Pengguna
                </p>
              </div>
            </div>
          </div>

          {/* Menu Items */}
          <div className="py-2">


            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors w-full"
            >
              <i className="material-symbols-outlined !text-xl">logout</i>
              Keluar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileMenu;
