import React, { useState, useEffect } from "react";

interface CountdownTimerProps {
  initialMinutes: number;
  onExpire?: () => void; // callback ketika waktu habis
}

const CountdownTimer: React.FC<CountdownTimerProps> = ({ initialMinutes, onExpire }) => {
  const [timeLeft, setTimeLeft] = useState(initialMinutes * 60); // dalam detik

  useEffect(() => {
    if (timeLeft <= 0) {
      if (onExpire) onExpire(); // panggil callback ketika habis
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timeLeft, onExpire]);

  const minutes = Math.floor(timeLeft / 60).toString().padStart(2, "0");
  const seconds = (timeLeft % 60).toString().padStart(2, "0");

  return (
    <p className="text-[#445164] dark:text-gray-400">
      Kode berlaku selama{" "}
      <span className="text-red-600 font-bold">{minutes}:{seconds} menit</span>
    </p>
  );
};

export default CountdownTimer;
