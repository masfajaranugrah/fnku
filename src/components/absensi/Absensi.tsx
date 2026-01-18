"use client";

import dynamic from "next/dynamic";
import React, { useState, useEffect, useRef } from "react";
import { Camera, MapPin, Check, RefreshCw, FileText, ThermometerSun } from "lucide-react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";

const ClockDisplay = dynamic(() => import("./ClockDisplay"), { ssr: false });

type AbsensiType = "masuk" | "pulang" | "izin" | "sakit";

const AbsensiUI: React.FC = () => {
  const [selectedType, setSelectedType] = useState<AbsensiType>("masuk");
  const [photoTaken, setPhotoTaken] = useState(false);
  const [photoDataUrl, setPhotoDataUrl] = useState<string>("");
  const [location, setLocation] = useState<{ lat: string; lng: string } | null>(null);
  const [keterangan, setKeterangan] = useState<string>("");

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [permissions, setPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [denied, setDenied] = useState(false);

  // Show keterangan input for izin and sakit
  const showKeteranganInput = selectedType === "izin" || selectedType === "sakit";

  // =============================
  // LOAD USER PERMISSIONS
  // =============================
  useEffect(() => {
    const loadAccess = async () => {
      try {
        const res = await axios.get("/api/akses");
        const perms = res?.data?.paketData?.data?.permissions ?? [];
        setPermissions(perms);

        if (!perms.includes("POST_ABSENSI")) setDenied(true);
      } catch (err) {
        setDenied(true);
      } finally {
        setLoading(false);
      }
    };
    loadAccess();
  }, []);

  // =============================
  // CAMERA
  // =============================
  const activateCamera = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast.error("Browser Anda tidak mendukung kamera");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err: any) {
      toast.error("Tidak dapat mengakses kamera. Pastikan izin kamera diizinkan.");
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    ctx?.drawImage(video, 0, 0);
    setPhotoDataUrl(canvas.toDataURL("image/jpeg"));
    setPhotoTaken(true);
  };

  const retakePhoto = () => {
    setPhotoTaken(false);
    setPhotoDataUrl("");
    activateCamera();
  };

  // =============================
  // GPS / LOCATION
  // =============================
  const getLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Browser tidak mendukung GPS");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setLocation({
          lat: pos.coords.latitude.toFixed(6),
          lng: pos.coords.longitude.toFixed(6),
        }),
      (err) => {
        toast.error("Gagal mendapatkan lokasi / izin ditolak.");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // =============================
  // AKTIFKAN KAMERA & GPS SETELAH PERMISSION
  // =============================
  useEffect(() => {
    if (!loading && !denied) {
      setTimeout(() => {
        activateCamera();
      }, 100);
      getLocation();

      if (/iphone|ipad|ipod/i.test(navigator.userAgent)) {
      }
    }
  }, [loading, denied]);

  // =============================
  // SUBMIT ABSENSI
  // =============================
  const submitAbsensi = async () => {
    // VALIDASI BERDASARKAN TYPE
    if (selectedType === "masuk" || selectedType === "pulang") {
      if (!photoTaken) {
        toast.error("Ambil foto dulu!");
        return;
      }
      if (!location) {
        toast.error("Lokasi belum terdeteksi!");
        return;
      }
    }

    if (selectedType === "izin" || selectedType === "sakit") {
      if (!keterangan.trim()) {
        toast.error("Tulis keterangan terlebih dahulu!");
        return;
      }
      // foto & lokasi opsional untuk izin/sakit
    }

    try {
      const payload = {
        type: selectedType, // masuk, pulang, izin, sakit
        foto: photoDataUrl || null,
        latitude: location?.lat ?? null,
        longitude: location?.lng ?? null,
        keterangan: showKeteranganInput ? keterangan : null,
        waktu: new Date().toISOString(),
      };

      console.log("=== PAYLOAD FRONTEND ===");
      console.log("type:", payload.type);
      console.log("foto length:", payload.foto?.length || 0);
      console.log("latitude:", payload.latitude);
      console.log("longitude:", payload.longitude);
      console.log("keterangan:", payload.keterangan);
      console.log("========================");

      let res;
      if (selectedType === "masuk") {
        res = await axios.post("/api/absensi", payload);
      } else if (selectedType === "pulang") {
        res = await axios.put("/api/absensi", payload);
      } else if (selectedType === "izin" || selectedType === "sakit") {
        res = await axios.post("/api/absensi", payload);
      }

      const typeLabel = selectedType.charAt(0).toUpperCase() + selectedType.slice(1);
      toast.success(`Absensi ${typeLabel} berhasil! ✅`);

      // RESET STATE
      setPhotoTaken(false);
      setPhotoDataUrl("");
      setSelectedType("masuk");
      setKeterangan("");

      activateCamera();
      getLocation();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Gagal submit absensi");
    }
  };

  // =============================
  // RENDER UI
  // =============================
  return (
    <>
      <Toaster position="top-right" />
      <div className="relative max-w-5xl mx-auto p-4">
        {denied && (
          <div className="absolute inset-0 z-20 flex items-center justify-center">
            <div className="absolute inset-0 backdrop-blur-sm"></div>
            <div className="relative p-10 rounded-md text-center max-w-md mx-auto bg-white dark:bg-gray-800 shadow-lg">
              <div className="w-20 h-20 flex items-center justify-center mb-4 mx-auto">
                <i className="material-symbols-outlined text-5xl text-gray-700 dark:text-gray-300">
                  lock
                </i>
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-800 dark:text-gray-100">
                Akses Ditolak
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm">
                Paket Anda tidak memiliki izin untuk fitur ini.
                <br /> Silakan upgrade paket untuk membuka akses.
              </p>
              <a href="/langganan" className="px-5 py-2 bg-primary-500 text-white rounded hover:bg-primary-600 transition">Upgrade Paket</a>
            </div>
          </div>
        )}

        <div className="mb-6 text-center text-3xl font-bold text-gray-800 dark:text-white">
          <ClockDisplay />
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* CAMERA */}
          <div className="flex-1">
            <div className="relative rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 aspect-square shadow-lg flex items-center justify-center">
              {!photoTaken ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
              ) : (
                <img src={photoDataUrl} alt="Captured" className="w-full h-full object-cover" />
              )}
              <canvas ref={canvasRef} className="hidden" />
            </div>

            <div className="flex gap-3 justify-center lg:justify-start mt-4">
              {!photoTaken ? (
                <button
                  onClick={capturePhoto}
                  className="flex-1 py-3 bg-purple-600 text-white font-semibold rounded-xl flex justify-center items-center gap-2 hover:bg-purple-700 transition"
                >
                  <Camera size={20} /> Ambil Foto
                </button>
              ) : (
                <button
                  onClick={retakePhoto}
                  className="flex-1 py-3 bg-gray-600 text-white font-semibold rounded-xl flex justify-center items-center gap-2 hover:bg-gray-700 transition"
                >
                  <RefreshCw size={20} /> Ambil Ulang
                </button>
              )}
            </div>
          </div>

          {/* FORM */}
          <div className="flex-1 flex flex-col gap-4">
            {/* Buttons Masuk & Pulang */}
            <div className="flex gap-4 justify-center lg:justify-start">
              <button
                onClick={() => setSelectedType("masuk")}
                className={`flex-1 py-4 rounded-xl font-bold text-white text-lg shadow-md transition ${selectedType === "masuk" ? "bg-green-600" : "bg-green-400 hover:bg-green-500"
                  }`}
              >
                Masuk
              </button>

              <button
                onClick={() => setSelectedType("pulang")}
                className={`flex-1 py-4 rounded-xl font-bold text-lg text-white shadow-md transition ${selectedType === "pulang" ? "bg-blue-600" : "bg-blue-400 hover:bg-blue-500"
                  }`}
              >
                Pulang
              </button>
            </div>

            {/* Buttons Izin & Sakit */}
            <div className="flex gap-3 justify-center lg:justify-start">
              <button
                onClick={() => setSelectedType("izin")}
                className={`flex-1 px-5 py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition shadow-md ${selectedType === "izin"
                  ? "bg-yellow-500 text-white"
                  : "bg-yellow-200 text-yellow-800 hover:bg-yellow-300"
                  }`}
              >
                <FileText size={18} /> Izin
              </button>

              <button
                onClick={() => setSelectedType("sakit")}
                className={`flex-1 px-5 py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition shadow-md ${selectedType === "sakit"
                  ? "bg-red-500 text-white"
                  : "bg-red-200 text-red-800 hover:bg-red-300"
                  }`}
              >
                <ThermometerSun size={18} /> Sakit
              </button>
            </div>

            {/* Textarea Keterangan untuk Izin/Sakit */}
            {showKeteranganInput && (
              <textarea
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                placeholder={`Tulis keterangan ${selectedType}...`}
                rows={3}
                className="mt-2 w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-yellow-400 dark:bg-gray-700 dark:text-white resize-none"
              />
            )}

            {/* Lokasi */}
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl text-center shadow-inner space-y-2">
              <MapPin size={24} className="mx-auto text-red-500" />
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Latitude: {location?.lat ?? "-"}
              </p>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Longitude: {location?.lng ?? "-"}
              </p>

              <button
                onClick={getLocation}
                className="mt-2 text-xs px-3 py-2 rounded-lg bg-gray-200 dark:bg-gray-700"
              >
                Refresh Lokasi
              </button>
            </div>

            {/* Submit Button */}
            <button
              onClick={submitAbsensi}
              className={`w-full py-4 rounded-xl text-white font-bold text-lg flex justify-center items-center gap-2 transition shadow-md ${selectedType === "masuk"
                ? "bg-green-600 hover:bg-green-700"
                : selectedType === "pulang"
                  ? "bg-blue-600 hover:bg-blue-700"
                  : selectedType === "sakit"
                    ? "bg-red-500 hover:bg-red-600"
                    : "bg-yellow-500 hover:bg-yellow-600"
                }`}
            >
              <Check size={24} /> Submit Absensi
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default AbsensiUI;