"use client";

import React, { useState } from "react";
import { Eye, EyeOff, RefreshCw } from "lucide-react";

interface PasswordInputProps {
value: string;
onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
className?: string;
}

const PasswordInput: React.FC<PasswordInputProps> = ({ value, onChange, className }) => {
const [strength, setStrength] = useState("");
const [showPassword, setShowPassword] = useState(false);

const evaluateStrength = (password: string) => {
let score = 0;
if (password.length >= 8) score++;
if (/[A-Z]/.test(password)) score++;
if (/[0-9]/.test(password)) score++;
if (/[^A-Za-z0-9]/.test(password)) score++;

 
if (score === 0) return "";
if (score === 1) return "Very Weak";
if (score === 2) return "Weak";
if (score === 3) return "Medium";
if (score >= 4) return "Strong";
return "";
 

};

const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
const newPassword = e.target.value;
onChange(e);
setStrength(evaluateStrength(newPassword));
};

const generatePassword = () => {
const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+";
let newPassword = "";
for (let i = 0; i < 12; i++) {
newPassword += charset.charAt(Math.floor(Math.random() * charset.length));
}

 
const syntheticEvent = {
  target: { name: "password", value: newPassword },
} as React.ChangeEvent<HTMLInputElement>;

onChange(syntheticEvent);
setStrength(evaluateStrength(newPassword));
 

};

return ( <div className="space-y-2">
 
 
  <div className="flex items-center gap-2">
    <div className="relative flex-1">
      <input
        type={showPassword ? "text" : "password"}
        name="password"
        value={value}
        onChange={handlePasswordChange}
        required
        className={`h-14 rounded-xl border border-gray-200 dark:border-gray-700 px-4 pr-12 w-full outline-none 
                    text-black dark:text-white placeholder-gray-400 dark:placeholder-gray-500 ${className ?? ""}`}
        placeholder="********"
      />

      <button
        type="button"
        onClick={() => setShowPassword(!showPassword)}
        className="absolute right-0 top-0 h-full px-3 flex items-center justify-center 
                   text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
      >
        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </div>

    <button
      type="button"
      onClick={generatePassword}
      className="h-14 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 
                 text-white flex items-center justify-center gap-2 transition-all"
    >
      <RefreshCw size={18} />
      Generate
    </button>
  </div>

  {strength && (
    <p
      className={`text-sm font-medium ${
        strength === "Very Weak"
          ? "text-red-600"
          : strength === "Weak"
          ? "text-orange-500"
          : strength === "Medium"
          ? "text-yellow-500"
          : "text-green-500"
      }`}
    >
      {strength}
    </p>
  )}
</div>
 
);
};

export default PasswordInput;
