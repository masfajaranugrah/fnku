"use client";

import { createContext, useContext } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

interface AuthContextType {
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();

  const logout = () => {
    // Hapus token dari cookie (server akan menghapus di endpoint)
    axios.post("/api/auth/logout").finally(() => {
      router.push("/authentication/sign-in/");
    });
  };

  /** =============================
   *  AXIOS INTERCEPTOR
   *  Auto logout jika token expired
   * ==============================*/
  axios.interceptors.response.use(
    (res) => res,
    (err) => {
      const status = err?.response?.status;

      if (status === 401) {
        logout();
      }

      return Promise.reject(err);
    }
  );

  return (
    <AuthContext.Provider value={{ logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext)!;
