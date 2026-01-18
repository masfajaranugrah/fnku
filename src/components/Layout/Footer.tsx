"use client";

import React from "react";

const Footer: React.FC = () => {
  return (
    <>
      <div className="grow"></div>

      <footer className="bg-white dark:bg-[#0c1427] rounded-t-md px-[20px] md:px-[25px] py-[15px] md:py-[20px] text-center">
        <p>
          © <span className="text-purple-500">HelloKpi</span> is Owned by{" "}
          <a
            href="https://devdream.my.id/"
            target="_blank"
            className="text-primary-500 transition-all hover:underline"
          >
            Fajar anugrah
          </a>
        </p>
      </footer>
    </>
  );
};

export default Footer;
