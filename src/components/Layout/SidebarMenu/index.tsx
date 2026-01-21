"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { usePermissions } from "@/hooks/usePermission";

interface SidebarMenuProps {
  toggleActive: () => void;
}

const SidebarMenu: React.FC<SidebarMenuProps> = ({ toggleActive }) => {
  const pathname = usePathname();
  const { hasPermission, loading } = usePermissions();
  const [openIndex, setOpenIndex] = React.useState<number | null>(0);

  const toggleAccordion = (index: number) => {
    setOpenIndex((prevIndex) => (prevIndex === index ? null : index));
  };

  if (loading) {
    return (
      <div className="sidebar-area bg-white dark:bg-[#0c1427] fixed z-[7] top-0 h-screen">
        <div className="flex items-center justify-center h-full">
          <div className="animate-pulse">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="sidebar-area bg-white dark:bg-[#0c1427] fixed z-30 top-0 h-screen transition-all rounded-r-md">
        <div className="logo bg-white dark:bg-[#0c1427] border-b border-gray-100 dark:border-[#172036] px-[25px] pt-[19px] pb-[15px] absolute z-[2] right-0 top-0 left-0">
          <Link
            href="/dashboard"
            className="transition-none relative flex items-center outline-none"
            onClick={toggleActive}
          >
            <Image
              src="/images/logo-icon.svg"
              alt="logo-icon"
              width={26}
              height={26}
            />
            <span className="font-bold text-black dark:text-white relative ltr:ml-[8px] rtl:mr-[8px] top-px text-xl">
              HelloKpi
            </span>
          </Link>

          <button
            type="button"
            className="burger-menu inline-block absolute z-[3] top-[24px] ltr:right-[25px] rtl:left-[25px] transition-all hover:text-primary-500"
            onClick={toggleActive}
          >
            <i className="material-symbols-outlined">close</i>
          </button>
        </div>

        <div className="pt-[89px] px-[22px] pb-[20px] h-screen overflow-y-scroll sidebar-custom-scrollbar">
          <div className="accordion">
            <span className="block relative font-medium uppercase text-gray-400 mb-[8px] text-xs">
              Main
            </span>

            {/* Dashboard - Selalu tampil */}
            <div className="accordion-item rounded-md text-black dark:text-white mb-[5px] whitespace-nowrap">
              <Link
                href="/dashboard"
                className={`accordion-button flex items-center transition-all py-[9px] ltr:pl-[14px] ltr:pr-[30px] rtl:pr-[14px] rtl:pl-[30px] rounded-md font-medium w-full relative hover:bg-gray-50 text-left dark:hover:bg-[#15203c] ${pathname === "/dashboard" ? "active" : ""
                  }`}
                onClick={(e) => {
                  if (window.innerWidth < 768) toggleActive();
                }}
              >
                <i className="material-symbols-outlined transition-all text-gray-500 dark:text-gray-400 ltr:mr-[7px] rtl:ml-[7px] !text-[22px] leading-none relative -top-px">
                  dashboard
                </i>
                <span className="title leading-none">Dashboard</span>
              </Link>
            </div>

            <span className="block relative font-medium uppercase text-gray-400 mb-[8px] text-xs [&:not(:first-child)]:mt-[22px]">
              Apps
            </span>

            {/* Member - Cek permission MEMBER */}
            {hasPermission('MEMBER') && (
              <div className="accordion-item rounded-md text-black dark:text-white mb-[5px] whitespace-nowrap">
                <button
                  className={`accordion-button toggle flex items-center transition-all py-[9px] ltr:pl-[14px] ltr:pr-[30px] rtl:pr-[14px] rtl:pl-[30px] rounded-md font-medium w-full relative hover:bg-gray-50 text-left dark:hover:bg-[#15203c] ${openIndex === 20 ? "open" : ""
                    }`}
                  type="button"
                  onClick={() => toggleAccordion(20)}
                >
                  <i className="material-symbols-outlined transition-all text-blue-500 dark:text-blue-400 ltr:mr-[7px] rtl:ml-[7px] !text-[22px] leading-none relative -top-px">
                    group
                  </i>
                  <span className="title leading-none">Member</span>
                </button>

                <div className={`accordion-collapse ${openIndex === 20 ? "open" : "hidden"}`}>
                  <div className="pt-[4px]">
                    <ul className="sidebar-sub-menu">
                      <li className="sidemenu-item mb-[4px] last:mb-0">
                        <Link
                          href="/members/team-members/"
                          className={`sidemenu-link rounded-md flex items-center relative transition-all font-medium text-gray-500 dark:text-gray-400 py-[9px] ltr:pl-[38px] ltr:pr-[30px] rtl:pr-[38px] rtl:pl-[30px] hover:text-primary-500 hover:bg-primary-50 w-full text-left dark:hover:bg-[#15203c] ${pathname === "/members/team-members/" ? "active" : ""
                            }`}
                          onClick={(e) => {
                            if (window.innerWidth < 768) toggleActive();
                          }}
                        >
                          All Members
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Role - Cek permission ROLE */}
            {hasPermission('ROLE') && (
              <div className="accordion-item rounded-md text-black dark:text-white mb-[5px] whitespace-nowrap">
                <button
                  className={`accordion-button toggle flex items-center transition-all py-[9px] ltr:pl-[14px] ltr:pr-[30px] rtl:pr-[14px] rtl:pl-[30px] rounded-md font-medium w-full relative hover:bg-gray-50 text-left dark:hover:bg-[#15203c] ${openIndex === 2 ? "open" : ""
                    }`}
                  type="button"
                  onClick={() => toggleAccordion(2)}
                >
                  <i className="material-symbols-outlined transition-all text-purple-500 dark:text-purple-400 ltr:mr-[7px] rtl:ml-[7px] !text-[22px] leading-none relative -top-px">
                    admin_panel_settings
                  </i>
                  <span className="title leading-none">Role</span>
                </button>

                <div className={`accordion-collapse ${openIndex === 2 ? "open" : "hidden"}`}>
                  <div className="pt-[4px]">
                    <ul className="sidebar-sub-menu">
                      <li className="sidemenu-item mb-[4px] last:mb-0">
                        <Link
                          href="/roles/"
                          className={`sidemenu-link rounded-md flex items-center relative transition-all font-medium text-gray-500 dark:text-gray-400 py-[9px] ltr:pl-[38px] ltr:pr-[30px] rtl:pr-[38px] rtl:pl-[30px] hover:text-primary-500 hover:bg-primary-50 w-full text-left dark:hover:bg-[#15203c] ${pathname === "/roles/" ? "active" : ""
                            }`}
                          onClick={(e) => {
                            if (window.innerWidth < 768) toggleActive();
                          }}
                        >
                          Roles
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Permission - Cek permission PERMISSION */}
            {hasPermission('PERMISSION') && (
              <div className="accordion-item rounded-md text-black dark:text-white mb-[5px] whitespace-nowrap">
                <button
                  className={`accordion-button toggle flex items-center transition-all py-[9px] ltr:pl-[14px] ltr:pr-[30px] rtl:pr-[14px] rtl:pl-[30px] rounded-md font-medium w-full relative hover:bg-gray-50 text-left dark:hover:bg-[#15203c] ${openIndex === 9 ? "open" : ""
                    }`}
                  type="button"
                  onClick={() => toggleAccordion(9)}
                >
                  <i className="material-symbols-outlined transition-all text-yellow-500 dark:text-yellow-400 ltr:mr-[7px] rtl:ml-[7px] !text-[22px] leading-none relative -top-px">
                    vpn_key
                  </i>
                  <span className="title leading-none">Permission</span>
                </button>

                <div className={`accordion-collapse ${openIndex === 9 ? "open" : "hidden"}`}>
                  <div className="pt-[4px]">
                    <ul className="sidebar-sub-menu">
                      <li className="sidemenu-item mb-[4px] last:mb-0">
                        <Link
                          href="/permission/"
                          className={`sidemenu-link rounded-md flex items-center relative transition-all font-medium text-gray-500 dark:text-gray-400 py-[9px] ltr:pl-[38px] ltr:pr-[30px] rtl:pr-[38px] rtl:pl-[30px] hover:text-primary-500 hover:bg-primary-50 w-full text-left dark:hover:bg-[#15203c] ${pathname === "/permission/" ? "active" : ""
                            }`}
                          onClick={(e) => {
                            if (window.innerWidth < 768) toggleActive();
                          }}
                        >
                          Permission
                        </Link>
                      </li>

                      <li className="sidemenu-item mb-[4px] last:mb-0">
                        <Link
                          href="/role-and-permission"
                          className={`sidemenu-link rounded-md flex items-center relative transition-all font-medium text-gray-500 dark:text-gray-400 py-[9px] ltr:pl-[38px] ltr:pr-[30px] rtl:pr-[38px] rtl:pl-[30px] hover:text-primary-500 hover:bg-primary-50 w-full text-left dark:hover:bg-[#15203c] ${pathname === "/role-and-permission" ? "active" : ""
                            }`}
                          onClick={(e) => {
                            if (window.innerWidth < 768) toggleActive();
                          }}
                        >
                          Role dan Permission
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Department - Cek permission DEPARTMENT */}
            {hasPermission('DEPARTMENT') && (
              <div className="accordion-item rounded-md text-black dark:text-white mb-[5px] whitespace-nowrap">
                <button
                  className={`accordion-button toggle flex items-center transition-all py-[9px] ltr:pl-[14px] ltr:pr-[30px] rtl:pr-[14px] rtl:pl-[30px] rounded-md font-medium w-full relative hover:bg-gray-50 text-left dark:hover:bg-[#15203c] ${openIndex === 10 ? "open" : ""
                    }`}
                  type="button"
                  onClick={() => toggleAccordion(10)}
                >
                  <i className="material-symbols-outlined transition-all text-green-500 dark:text-green-400 ltr:mr-[7px] rtl:ml-[7px] !text-[22px] leading-none relative -top-px">
                    apartment
                  </i>
                  <span className="title leading-none">Department</span>
                </button>

                <div className={`accordion-collapse ${openIndex === 10 ? "open" : "hidden"}`}>
                  <div className="pt-[4px]">
                    <ul className="sidebar-sub-menu">
                      <li className="sidemenu-item mb-[4px] last:mb-0">
                        <Link
                          href="/department"
                          className={`sidemenu-link rounded-md flex items-center relative transition-all font-medium text-gray-500 dark:text-gray-400 py-[9px] ltr:pl-[38px] ltr:pr-[30px] rtl:pr-[38px] rtl:pl-[30px] hover:text-primary-500 hover:bg-primary-50 w-full text-left dark:hover:bg-[#15203c] ${pathname === "/department" ? "active" : ""
                            }`}
                          onClick={(e) => {
                            if (window.innerWidth < 768) toggleActive();
                          }}
                        >
                          Department
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Absensi - Cek permission ABSENSI */}
            {hasPermission('ABSENSI') && (
              <div className="accordion-item rounded-md text-black dark:text-white mb-[5px] whitespace-nowrap">
                <button
                  className={`accordion-button toggle flex items-center transition-all py-[9px] ltr:pl-[14px] ltr:pr-[30px] rtl:pr-[14px] rtl:pl-[30px] rounded-md font-medium w-full relative hover:bg-gray-50 text-left dark:hover:bg-[#15203c] ${openIndex === 19 ? "open" : ""
                    }`}
                  type="button"
                  onClick={() => toggleAccordion(19)}
                >
                  <i className="material-symbols-outlined transition-all text-pink-500 dark:text-pink-400 ltr:mr-[7px] rtl:ml-[7px] !text-[22px] leading-none relative -top-px">
                    event_available
                  </i>
                  <span className="title leading-none">Absensi</span>
                </button>

                <div className={`accordion-collapse ${openIndex === 19 ? "open" : "hidden"}`}>
                  <div className="pt-[4px]">
                    <ul className="sidebar-sub-menu">
                      <li className="sidemenu-item mb-[4px] last:mb-0">
                        <Link
                          href="/absensi"
                          className={`sidemenu-link rounded-md flex items-center relative transition-all font-medium text-gray-500 dark:text-gray-400 py-[9px] ltr:pl-[38px] ltr:pr-[30px] rtl:pr-[38px] rtl:pl-[30px] hover:text-primary-500 hover:bg-primary-50 w-full text-left dark:hover:bg-[#15203c] ${pathname === "/absensi" ? "active" : ""
                            }`}
                          onClick={(e) => {
                            if (window.innerWidth < 768) toggleActive();
                          }}
                        >
                          Absensi
                        </Link>
                      </li>
                      <li className="sidemenu-item mb-[4px] last:mb-0">
                        <Link
                          href="/absensi/list-absensi/"
                          className={`sidemenu-link rounded-md flex items-center relative transition-all font-medium text-gray-500 dark:text-gray-400 py-[9px] ltr:pl-[38px] ltr:pr-[30px] rtl:pr-[38px] rtl:pl-[30px] hover:text-primary-500 hover:bg-primary-50 w-full text-left dark:hover:bg-[#15203c] ${pathname === "/absensi/list-absensi/" ? "active" : ""
                            }`}
                          onClick={(e) => {
                            if (window.innerWidth < 768) toggleActive();
                          }}
                        >
                          List Absensi
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Sprint - Cek permission SPRINT */}
            {hasPermission('SPRINT') && (
              <div className="accordion-item rounded-md text-black dark:text-white mb-[5px] whitespace-nowrap">
                <button
                  className={`accordion-button toggle flex items-center transition-all py-[9px] ltr:pl-[14px] ltr:pr-[30px] rtl:pr-[14px] rtl:pl-[30px] rounded-md font-medium w-full relative hover:bg-gray-50 text-left dark:hover:bg-[#15203c] ${openIndex === 8 ? "open" : ""
                    }`}
                  type="button"
                  onClick={() => toggleAccordion(8)}
                >
                  <i className="material-symbols-outlined transition-all text-orange-500 dark:text-orange-400 ltr:mr-[7px] rtl:ml-[7px] !text-[22px] leading-none relative -top-px">
                    directions_run
                  </i>
                  <span className="title leading-none">Sprint & Standup</span>
                </button>

                <div className={`accordion-collapse ${openIndex === 8 ? "open" : "hidden"}`}>
                  <div className="pt-[4px]">
                    <ul className="sidebar-sub-menu">
                      <li className="sidemenu-item mb-[4px] last:mb-0">
                        <Link
                          href="/sprint"
                          className={`sidemenu-link rounded-md flex items-center relative transition-all font-medium text-gray-500 dark:text-gray-400 py-[9px] ltr:pl-[38px] ltr:pr-[30px] rtl:pr-[38px] rtl:pl-[30px] hover:text-primary-500 hover:bg-primary-50 w-full text-left dark:hover:bg-[#15203c] ${pathname === "/sprint" ? "active" : ""
                            }`}
                          onClick={(e) => {
                            if (window.innerWidth < 768) toggleActive();
                          }}
                        >
                          Sprint
                        </Link>
                      </li>
                      <li className="sidemenu-item mb-[4px] last:mb-0">
                        <Link
                          href="/standup"
                          className={`sidemenu-link rounded-md flex items-center relative transition-all font-medium text-gray-500 dark:text-gray-400 py-[9px] ltr:pl-[38px] ltr:pr-[30px] rtl:pr-[38px] rtl:pl-[30px] hover:text-primary-500 hover:bg-primary-50 w-full text-left dark:hover:bg-[#15203c] ${pathname === "/standup" ? "active" : ""
                            }`}
                          onClick={(e) => {
                            if (window.innerWidth < 768) toggleActive();
                          }}
                        >
                          StandUp
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* KPI - Cek permission KPI */}
            {hasPermission('KPI') && (
              <div className="accordion-item rounded-md text-black dark:text-white mb-[5px] whitespace-nowrap">
                <button
                  className={`accordion-button toggle flex items-center transition-all py-[9px] ltr:pl-[14px] ltr:pr-[30px] rtl:pr-[14px] rtl:pl-[30px] rounded-md font-medium w-full relative hover:bg-gray-50 text-left dark:hover:bg-[#15203c] ${openIndex === 7 ? "open" : ""
                    }`}
                  type="button"
                  onClick={() => toggleAccordion(7)}
                >
                  <i className="material-symbols-outlined transition-all text-teal-500 dark:text-teal-400 ltr:mr-[7px] rtl:ml-[7px] !text-[22px] leading-none relative -top-px">
                    bar_chart
                  </i>
                  <span className="title leading-none">KPI</span>
                </button>

                <div className={`accordion-collapse ${openIndex === 7 ? "open" : "hidden"}`}>
                  <div className="pt-[4px]">
                    <ul className="sidebar-sub-menu">
                      <li className="sidemenu-item mb-[4px] last:mb-0">
                        <Link
                          href="/kpi"
                          className={`sidemenu-link rounded-md flex items-center relative transition-all font-medium text-gray-500 dark:text-gray-400 py-[9px] ltr:pl-[38px] ltr:pr-[30px] rtl:pr-[38px] rtl:pl-[30px] hover:text-primary-500 hover:bg-primary-50 w-full text-left dark:hover:bg-[#15203c] ${pathname === "/kpi" ? "active" : ""
                            }`}
                          onClick={(e) => {
                            if (window.innerWidth < 768) toggleActive();
                          }}
                        >
                          Kpi
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Laporan - Cek permission LAPORAN */}
            {hasPermission('LAPORAN') && (
              <div className="accordion-item rounded-md text-black dark:text-white mb-[5px] whitespace-nowrap">
                <button
                  className={`accordion-button toggle flex items-center transition-all py-[9px] ltr:pl-[14px] ltr:pr-[30px] rtl:pr-[14px] rtl:pl-[30px] rounded-md font-medium w-full relative hover:bg-gray-50 text-left dark:hover:bg-[#15203c] ${openIndex === 11 ? "open" : ""
                    }`}
                  type="button"
                  onClick={() => toggleAccordion(11)}
                >
                  <i className="material-symbols-outlined transition-all text-red-500 dark:text-red-400 ltr:mr-[7px] rtl:ml-[7px] !text-[22px] leading-none relative -top-px">
                    receipt_long
                  </i>
                  <span className="title leading-none">Laporan</span>
                </button>

                <div className={`accordion-collapse ${openIndex === 11 ? "open" : "hidden"}`}>
                  <div className="pt-[4px]">
                    <ul className="sidebar-sub-menu">
                      <li className="sidemenu-item mb-[4px] last:mb-0">
                        <Link
                          href="/laporan"
                          className={`sidemenu-link rounded-md flex items-center relative transition-all font-medium text-gray-500 dark:text-gray-400 py-[9px] ltr:pl-[38px] ltr:pr-[30px] rtl:pr-[38px] rtl:pl-[30px] hover:text-primary-500 hover:bg-primary-50 w-full text-left dark:hover:bg-[#15203c] ${pathname === "/laporan" ? "active" : ""
                            }`}
                          onClick={(e) => {
                            if (window.innerWidth < 768) toggleActive();
                          }}
                        >
                          Laporan
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Catatan - Papan Kanban */}
            <div className="accordion-item rounded-md text-black dark:text-white mb-[5px] whitespace-nowrap">
              <Link
                href="/catatan"
                className={`accordion-button flex items-center transition-all py-[9px] ltr:pl-[14px] ltr:pr-[30px] rtl:pr-[14px] rtl:pl-[30px] rounded-md font-medium w-full relative hover:bg-gray-50 text-left dark:hover:bg-[#15203c] ${pathname === "/catatan" ? "active" : ""
                  }`}
                onClick={(e) => {
                  if (window.innerWidth < 768) toggleActive();
                }}
              >
                <i className="material-symbols-outlined transition-all text-amber-500 dark:text-amber-400 ltr:mr-[7px] rtl:ml-[7px] !text-[22px] leading-none relative -top-px">
                  sticky_note_2
                </i>
                <span className="title leading-none">Catatan</span>
              </Link>
            </div>

            {/* Langganan - Cek permission LANGGANAN */}
            {hasPermission('LANGGANAN') && (
              <div className="accordion-item rounded-md text-black dark:text-white mb-[5px] whitespace-nowrap">
                <button
                  className={`accordion-button toggle flex items-center transition-all py-[9px] ltr:pl-[14px] ltr:pr-[30px] rtl:pr-[14px] rtl:pl-[30px] rounded-md font-medium w-full relative hover:bg-gray-50 text-left dark:hover:bg-[#15203c] ${openIndex === 17 ? "open" : ""
                    }`}
                  type="button"
                  onClick={() => toggleAccordion(17)}
                >
                  <i className="material-symbols-outlined transition-all text-indigo-500 dark:text-indigo-400 ltr:mr-[7px] rtl:ml-[7px] !text-[22px] leading-none relative -top-px">
                    loyalty
                  </i>
                  <span className="title leading-none">Langganan</span>
                </button>

                <div className={`accordion-collapse ${openIndex === 17 ? "open" : "hidden"}`}>
                  <div className="pt-[4px]">
                    <ul className="sidebar-sub-menu">
                      <li className="sidemenu-item mb-[4px] last:mb-0">
                        <Link
                          href="/langganan"
                          className={`sidemenu-link rounded-md flex items-center relative transition-all font-medium text-gray-500 dark:text-gray-400 py-[9px] ltr:pl-[38px] ltr:pr-[30px] rtl:pr-[38px] rtl:pl-[30px] hover:text-primary-500 hover:bg-primary-50 w-full text-left dark:hover:bg-[#15203c] ${pathname === "/langganan" ? "active" : ""
                            }`}
                          onClick={(e) => {
                            if (window.innerWidth < 768) toggleActive();
                          }}
                        >
                          Langganan
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Settings - Cek permission SETTINGS */}
            {hasPermission('SETTINGS') && (
              <div className="accordion-item rounded-md text-black dark:text-white mb-[5px] whitespace-nowrap">
                <button
                  className={`accordion-button toggle flex items-center transition-all py-[9px] ltr:pl-[14px] ltr:pr-[30px] rtl:pr-[14px] rtl:pl-[30px] rounded-md font-medium w-full relative hover:bg-gray-50 text-left dark:hover:bg-[#15203c] ${openIndex === 21 ? "open" : ""
                    }`}
                  type="button"
                  onClick={() => toggleAccordion(21)}
                >
                  <i className="material-symbols-outlined transition-all text-gray-700 dark:text-gray-200 ltr:mr-[7px] rtl:ml-[7px] !text-[22px] leading-none relative -top-px">
                    settings
                  </i>
                  <span className="title leading-none">Settings</span>
                </button>

                <div className={`accordion-collapse ${openIndex === 21 ? "open" : "hidden"}`}>
                  <div className="pt-[4px]">
                    <ul className="sidebar-sub-menu">
                      <li className="sidemenu-item mb-[4px] last:mb-0">
                        <Link
                          href="/settings/"
                          className={`sidemenu-link rounded-md flex items-center relative transition-all font-medium text-gray-500 dark:text-gray-400 py-[9px] ltr:pl-[38px] ltr:pr-[30px] rtl:pr-[38px] rtl:pl-[30px] hover:text-primary-500 hover:bg-primary-50 w-full text-left dark:hover:bg-[#15203c] ${pathname === "/settings/" ? "active" : ""
                            }`}
                          onClick={(e) => {
                            if (window.innerWidth < 768) toggleActive();
                          }}
                        >
                          Account Settings
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default SidebarMenu;
