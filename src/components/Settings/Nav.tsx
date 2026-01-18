"use client";

import React from "react"; 
import Link from "next/link";
import { usePathname } from "next/navigation";

const Nav: React.FC = () => {
  const pathname = usePathname();

  return (
    <>
      <ul className="mb-[10px]">
        <li className="inline-block mb-[15px] ltr:mr-[11px] rtl:ml-[11px] ltr:last:mr-0 rtl:last:ml-0">
          <Link
            href="/settings/"
            className={`block rounded-md font-medium py-[8.5px] px-[15px] text-primary-500 border border-primary-500 transition-all  ${
              pathname === "/settings/" ? "bg-primary-500 text-white" : ""
            }`}>
            Account Settings
          </Link>
        </li>
      </ul>
    </>
  );
};

export default Nav;
