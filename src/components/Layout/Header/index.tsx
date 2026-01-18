"use client";

import React, { useEffect } from "react";
import DarkMode from "./DarkMode";
import Fullscreen from "./Fullscreen";
import Notifications from "./Notifications";
import ProfileMenu from "./ProfileMenu";

interface HeaderProps {
  toggleActive: () => void;
}

const Header: React.FC<HeaderProps> = ({ toggleActive }) => {
  useEffect(() => {
    const elementId = document.getElementById("header");
    const handleScroll = () => {
      if (window.scrollY > 100) {
        elementId?.classList.add("shadow-lg");
      } else {
        elementId?.classList.remove("shadow-lg");
      }
    };
    document.addEventListener("scroll", handleScroll);
    return () => {
      document.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <header
      id="header"
      className="header-area bg-white dark:bg-[#0c1427] border-b border-gray-100 dark:border-[#1f2a44] py-3 px-4 md:px-6 fixed top-0 left-0 right-0 z-[50] transition-all duration-200"
    >
      <div className="flex items-center justify-between h-[48px]">
        {/* Left Section: Menu Toggle + Logo */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-gray-50 dark:bg-[#1f2a44] text-gray-600 dark:text-gray-300 hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-900/30 dark:hover:text-primary-400 transition-all"
            onClick={toggleActive}
            aria-label="Toggle sidebar"
          >
            <i className="material-symbols-outlined !text-xl">menu</i>
          </button>

          {/* Logo/Brand - visible on larger screens */}

        </div>

        {/* Right Section: Actions */}
        <div className="flex items-center gap-1 md:gap-2">
          {/* Dark Mode Toggle */}
          <DarkMode />

          {/* Notifications */}
          <Notifications />

          {/* Fullscreen */}
          <div className="hidden md:block">
            <Fullscreen />
          </div>

          {/* Divider */}
          <div className="hidden md:block w-px h-8 bg-gray-200 dark:bg-[#1f2a44] mx-2" />

          {/* Profile Menu */}
          <ProfileMenu />
        </div>
      </div>
    </header>
  );
};

export default Header;
