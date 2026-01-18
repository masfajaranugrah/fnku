"use client";

import Image from "next/image";
import Link from "next/link";

export default function Page() {
  return (
    <>
      <div className="trezo-card bg-white dark:bg-[#0c1427] mb-[25px] p-[20px] md:p-[25px] rounded-md">
        <div className="trezo-card-content md:pb-[75px] text-center">
          <Image
            src="/images/payment-success.png"
            className="inline-block"
            alt="payment-success-image"
            width={350}
            height={350}
          />

          <h4 className="!text-[20px] md:!text-[22px] !mt-[25px] md:!mt-[33px] !mb-[12px] font-semibold">
            Payment Completed Successfully!
          </h4>

          <p className="text-gray-600 dark:text-gray-300 max-w-[420px] mx-auto leading-relaxed">
            Thank you! Your payment has been processed and the transaction is now confirmed.
            You can return to your dashboard or continue exploring our services.
          </p>

          <Link
            href="/dashboard/ecommerce/"
            className="inline-block font-medium rounded-md md:text-md mt-[14px] py-[12px] px-[28px] text-white bg-green-600 transition-all hover:bg-green-500"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    </>
  );
}
