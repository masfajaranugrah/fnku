"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import axios from "axios";

type Notification = {
  id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  read: boolean;
  createdAt: string;
};

const Notifications: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Fetch notifications from API
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await axios.get("/api/notifications", { withCredentials: true });
        if (res.data?.data) {
          setNotifications(res.data.data);
        }
      } catch (error) {
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();

    // Refresh every 5 minutes
    const interval = setInterval(fetchNotifications, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const handleClearAll = async () => {
    try {
      await axios.put("/api/notifications", { readAll: true }, { withCredentials: true });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (error) {
    }
  };

  const markAsRead = async (id: string) => {
    try {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    } catch (error) {
    }
  };

  const handleDropdownToggle = () => {
    setActive((prevState) => !prevState);
  };

  // Handle clicks outside the dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setActive(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getIconByType = (type: string) => {
    switch (type) {
      case "success":
        return { icon: "check_circle", color: "text-[#00b69b]" };
      case "warning":
        return { icon: "warning", color: "text-amber-500" };
      case "error":
        return { icon: "error", color: "text-red-500" };
      default:
        return { icon: "info", color: "text-primary-500" };
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Baru saja";
    if (diffMins < 60) return `${diffMins} menit lalu`;
    if (diffHours < 24) return `${diffHours} jam lalu`;
    if (diffDays < 7) return `${diffDays} hari lalu`;
    return date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
  };

  return (
    <div
      className="relative notifications-menu mx-[8px] md:mx-[10px] lg:mx-[12px] ltr:first:ml-0 ltr:last:mr-0 rtl:first:mr-0 rtl:last:ml-0"
      ref={dropdownRef}
    >
      <button
        type="button"
        onClick={handleDropdownToggle}
        className={`leading-none inline-block transition-all relative top-[2px] hover:text-primary-500 ${active ? "active" : ""
          }`}
      >
        <i className="material-symbols-outlined !text-[22px] md:!text-[24px]">
          notifications
        </i>
        {unreadCount > 0 && (
          <span className="top-[3px] ltr:right-[4px] rtl:left-[4px] min-w-[16px] h-[16px] rounded-full absolute bg-orange-500 flex items-center justify-center text-white text-[10px] font-bold">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {active && (
        <div className="notifications-menu-dropdown bg-white dark:bg-[#0c1427] transition-all shadow-3xl dark:shadow-none py-[17px] absolute mt-[17px] md:mt-[20px] w-[290px] md:w-[350px] z-[1] top-full ltr:-right-[120px] ltr:md:right-0 rtl:-left-[120px] rtl:md:left-0 rounded-md">
          <div className="flex items-center justify-between px-[20px] pb-[17px]">
            <span className="font-semibold text-black dark:text-white text-[15px]">
              Notifikasi{" "}
              <span className="text-gray-500 dark:text-gray-400 font-normal text-base">
                ({notifications.length})
              </span>
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                className="text-primary-500 text-sm"
                onClick={handleClearAll}
              >
                Tandai Dibaca
              </button>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <i className="material-symbols-outlined text-3xl mb-2">notifications_off</i>
              <p className="text-sm">Tidak ada notifikasi</p>
            </div>
          ) : (
            <ul className="mb-[18px] max-h-[300px] overflow-y-auto">
              {notifications.map((notification) => {
                const { icon, color } = getIconByType(notification.type);
                return (
                  <li
                    key={notification.id}
                    onClick={() => markAsRead(notification.id)}
                    className={`relative border-b border-gray-100 dark:border-[#172036] border-dashed py-[17px] ltr:pl-[75px] ltr:pr-[20px] rtl:pr-[75px] rtl:pl-[20px] first:border-t cursor-pointer hover:bg-gray-50 dark:hover:bg-[#111c32] ${!notification.read ? "bg-primary-50/50 dark:bg-primary-900/10" : ""
                      }`}
                  >
                    <div
                      className={`rounded-full flex items-center justify-center absolute text-center top-1/2 -translate-y-1/2 ltr:left-[20px] rtl:right-[20px] w-[44px] h-[44px] ${color} bg-[#4936f50d]`}
                    >
                      <i className="material-symbols-outlined !text-[22px]">
                        {icon}
                      </i>
                    </div>
                    {/* Safe text rendering - no dangerouslySetInnerHTML */}
                    <span className="block mb-[3px] text-black dark:text-white font-medium">
                      {notification.title}
                    </span>
                    <span className="block text-sm text-gray-600 dark:text-gray-300 mb-1">
                      {notification.message}
                    </span>
                    <span className="block text-gray-500 dark:text-gray-400 text-xs">
                      {formatTime(notification.createdAt)}
                    </span>
                    {!notification.read && (
                      <span className="inline-block rounded-full bg-primary-500 absolute w-[6px] h-[6px] right-[20px] top-1/2 -translate-y-1/2"></span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          <div className="text-center">
            <Link
              href="/notifications/"
              className="inline-block font-medium relative text-primary-500 transition-all hover:underline"
            >
              Lihat Semua Notifikasi
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notifications;
