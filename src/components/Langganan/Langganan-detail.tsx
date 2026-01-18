"use client";
import { useParams, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Check, ArrowLeft, CreditCard, Clock, Shield } from "lucide-react";

interface Package {
  id: string;
  name: string;
  price: number;
  permissions: string[];
}

const LanggananDetail = () => {
  const params = useParams();
  const router = useRouter();
  const [pkg, setPkg] = useState<Package | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  const fetchPackage = async () => {
    try {
      const res = await axios.get(`/api/paket/packages/${params.id}`);
      if (res.data?.status === "success") {
        setPkg(res.data.data);
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackage();
  }, [params.id]);

  const handlePay = async () => {
    if (!pkg) return;
    setPaying(true);
    try {
      const res = await axios.post("/api/langganan", {
        packageId: params.id,
        duration: 1
      });
      if (res.data?.redirectUrl) {
        window.location.href = res.data.redirectUrl;
      } else {
        alert("Gagal mendapatkan redirect URL dari server");
        setPaying(false);
      }
    } catch (error: any) {
      alert(error?.response?.data?.message || "Terjadi kesalahan saat memproses pembayaran");
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300 text-lg">Loading paket...</p>
        </div>
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-6xl mb-4">📦</div>
          <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">
            Paket tidak ditemukan
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Paket yang Anda cari tidak tersedia
          </p>
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-primary-500 dark:hover:text-primary-400 transition-colors mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Kembali ke Paket</span>
        </button>

        <div className="grid md:grid-cols-5 gap-6">
          {/* Package Details - Left Side */}
          <div className="md:col-span-3 bg-white dark:bg-[#0c1427] rounded-2xl shadow-lg border border-gray-200 dark:border-[#1d2539] p-8">
            <div className="mb-6">
              <span className="inline-block px-3 py-1 text-xs font-semibold text-primary-600 dark:text-primary-400 bg-primary-100 dark:bg-primary-900/30 rounded-full mb-3">
                PAKET LANGGANAN
              </span>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {pkg.name}
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Nikmati akses penuh ke {pkg.permissions.length} fitur premium
              </p>
            </div>

            {/* Features List */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary-500" />
                Fitur yang Didapatkan
              </h3>
              <ul className="space-y-3">
                {pkg.permissions.map((f, i) => (
                  <li 
                    key={i} 
                    className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-[#0a0f1e] border border-gray-100 dark:border-[#1d2539] transition-all hover:border-primary-500 dark:hover:border-primary-500"
                  >
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mt-0.5">
                      <Check className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                    </div>
                    <span className="text-gray-700 dark:text-gray-300 font-medium">
                      {f.replace(/_/g, " ")}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Additional Info */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-blue-50 dark:bg-blue-900/10 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-400">
                <Clock className="w-4 h-4" />
                <span>Akses 30 Hari</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-400">
                <Shield className="w-4 h-4" />
                <span>Garansi Uang Kembali</span>
              </div>
            </div>
          </div>

          {/* Payment Summary - Right Side */}
          <div className="md:col-span-2">
            <div className="bg-white dark:bg-[#0c1427] rounded-2xl shadow-lg border border-gray-200 dark:border-[#1d2539] p-6 sticky top-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Ringkasan Pembayaran
              </h3>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-[#1d2539]">
                  <span className="text-gray-600 dark:text-gray-400">Paket</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{pkg.name}</span>
                </div>
                
                <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-[#1d2539]">
                  <span className="text-gray-600 dark:text-gray-400">Durasi</span>
                  <span className="font-semibold text-gray-900 dark:text-white">1 Bulan</span>
                </div>
                
                <div className="flex justify-between items-center pt-2">
                  <span className="text-lg font-semibold text-gray-900 dark:text-white">Total</span>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-primary-500">
                      Rp {pkg.price.toLocaleString("id-ID")}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      per bulan
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={handlePay}
                disabled={paying}
                className="w-full bg-primary-500 text-white py-4 px-6 rounded-xl font-semibold hover:bg-primary-600 transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 shadow-lg shadow-primary-500/30"
              >
                {paying ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Memproses...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5" />
                    <span>Bayar Sekarang</span>
                  </>
                )}
              </button>

              <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-4">
                Dengan melanjutkan pembayaran, Anda menyetujui syarat dan ketentuan kami
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LanggananDetail;