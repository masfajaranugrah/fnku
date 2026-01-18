"use client";

import React, { useState, ReactNode } from "react";
import { usePathname } from "next/navigation";
import SidebarMenu from "@/components/Layout/SidebarMenu";
import Header from "@/components/Layout/Header";
import Footer from "@/components/Layout/Footer";

interface LayoutProviderProps {
  children: ReactNode;
}

const LayoutProvider: React.FC<LayoutProviderProps> = ({ children }) => {
  const pathnameRaw = usePathname() || "/";
  const pathname = pathnameRaw.replace(/\/+$/, ""); // Hilangkan trailing slash

  const [active, setActive] = useState<boolean>(false);

  const toggleActive = () => {
    setActive(!active);
  };

  // Halaman yang tidak memerlukan SidebarMenu dan Header
  const noSidebarPages = [
    "/authentication/sign-in",
    "/authentication/sign-up",
    "/authentication/forgot-password",
    "/authentication/reset-password",
    "/authentication/confirm-email",
    "/authentication/verification",
    "/authentication/resend-code",
    "/authentication/logout",
    "/coming-soon",
    "/",
    "/front-pages/features",
    "/front-pages/team",
    "/front-pages/faq",
    "/front-pages/contact",
  ];

  const isNoSidebarPage = noSidebarPages.includes(pathname);

  return (
    <div className={`main-content-wrap transition-all ${active ? "active" : ""}`}>
      {!isNoSidebarPage && (
        <>
          <SidebarMenu toggleActive={toggleActive} />
          <Header toggleActive={toggleActive} />
        </>
      )}

      <div className="main-content transition-all flex flex-col overflow-hidden min-h-screen">
        {children}

        {!isNoSidebarPage && <Footer />}
      </div>
    </div>
  );
};

export default LayoutProvider;
