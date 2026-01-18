"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { ApexOptions } from "apexcharts";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

interface KpiItem {
  id: string;
  title: string;
  target: number;
  achieved: number;
  date: string;
}

const KpiRealtime: React.FC = () => {
  const [kpis, setKpis] = useState<KpiItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [ready, setReady] = useState<boolean>(false);

  const fetchKpi = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/kpi", { credentials: "include" });
      const data = await res.json();
      const items: KpiItem[] = Array.isArray(data?.data) ? data.data : [];
      setKpis(items);
    } catch (err) {
      setKpis([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setReady(true);
    fetchKpi();
    const t = setInterval(fetchKpi, 10000);
    return () => clearInterval(t);
  }, []);

  const progressSeries = useMemo(() => {
    const points = kpis.map((item) => {
      const pct = item.target ? Math.round((item.achieved / item.target) * 100) : 0;
      return Math.max(0, Math.min(200, pct));
    });
    return points.length ? points : [0];
  }, [kpis]);

  const categories = useMemo(() => {
    return kpis.map((item) => item.title?.slice(0, 16) || "KPI").map((t, idx) => (t || "KPI") + (kpis.length > 1 ? ` #${idx + 1}` : ""));
  }, [kpis]);

  const avgProgress = useMemo(() => {
    if (!kpis.length) return 0;
    const total = kpis.reduce((sum, item) => {
      const pct = item.target ? (item.achieved / item.target) * 100 : 0;
      return sum + pct;
    }, 0);
    return Math.round(total / kpis.length);
  }, [kpis]);

  const options: ApexOptions = {
    chart: {
      toolbar: { show: false },
      animations: { enabled: true, easing: "easeinout", speed: 700 },
    },
    colors: ["#7c3aed"],
    plotOptions: {
      bar: {
        borderRadius: 8,
        columnWidth: "38%",
        endingShape: "rounded",
        distributed: false,
      },
    },
    dataLabels: { enabled: false },
    stroke: { show: true, width: 1, colors: ["#f4f1ff"] },
    fill: {
      type: "gradient",
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.9,
        opacityTo: 0.6,
        stops: [0, 60, 100],
      },
    },
    xaxis: {
      categories,
      labels: {
        rotate: -15,
        style: { colors: "#94a3b8", fontSize: "11px" },
        trim: true,
        hideOverlappingLabels: true,
      },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      labels: {
        formatter: (val) => `${Math.round(val)}%`,
        style: { colors: "#94a3b8", fontSize: "11px" },
      },
      min: 0,
      max: 200,
      tickAmount: 4,
    },
    grid: {
      borderColor: "#e2e8f0",
      strokeDashArray: 4,
    },
    tooltip: {
      y: {
        formatter: (val) => `${val}%`,
      },
    },
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-100 dark:border-[#1f2a44] bg-white dark:bg-[#0c1427] shadow-xl">
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-r from-purple-500/15 via-indigo-500/10 to-sky-400/10 blur-3xl pointer-events-none" />

      <div className="relative p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-200 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
              Realtime KPI
            </div>
            <h4 className="text-2xl font-bold text-slate-900 dark:text-white mt-2">Progress Terbaru</h4>
            <p className="text-sm text-slate-500 dark:text-slate-400">Auto refresh setiap 10 detik</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#111c32] border border-slate-200 dark:border-[#1f2a44] text-sm font-semibold text-slate-600 dark:text-slate-200">
              {kpis.length} KPI aktif
            </div>
            <button
              onClick={fetchKpi}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 text-white text-sm font-semibold shadow-lg shadow-purple-500/30 hover:bg-purple-700 transition"
            >
              <i className="material-symbols-outlined text-base">refresh</i>
              Refresh
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#111c32] border border-slate-100 dark:border-[#1f2a44]">
            <p className="text-xs text-slate-500 dark:text-slate-400">Rata-rata progress</p>
            <div className="flex items-end gap-2 mt-2">
              <span className="text-3xl font-bold text-slate-900 dark:text-white">{avgProgress}%</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">vs target</span>
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-500/10 border border-purple-100 dark:border-purple-500/30">
            <p className="text-xs text-purple-700 dark:text-purple-200">Status</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-sm font-semibold text-purple-800 dark:text-purple-100">Live update</span>
            </div>
            <p className="text-[11px] text-purple-600 dark:text-purple-200/80 mt-1">Terakhir: {loading ? "memuat..." : "sekarang"}</p>
          </div>
        </div>

        <div className="h-[240px] rounded-2xl bg-white dark:bg-[#0c1427] border border-slate-100 dark:border-[#1f2a44] p-3">
          {ready ? (
            <Chart
              options={options}
              series={[{ name: "Progress", data: progressSeries }]}
              type="bar"
              height={220}
            />
          ) : (
            <div className="h-full bg-slate-50 dark:bg-[#111c32] rounded-xl" />)
          }
        </div>
      </div>
    </div>
  );
};

export default KpiRealtime;
