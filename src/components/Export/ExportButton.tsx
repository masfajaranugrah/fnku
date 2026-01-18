"use client";

import React, { useState } from "react";

interface ExportButtonProps {
    onExportPDF?: () => void;
    onExportExcel?: () => void;
    disabled?: boolean;
}

const ExportButton: React.FC<ExportButtonProps> = ({
    onExportPDF,
    onExportExcel,
    disabled = false,
}) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="relative">
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                disabled={disabled}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-[#0c1427] border border-slate-200 dark:border-[#1f2a44] text-slate-700 dark:text-slate-200 rounded-xl font-medium hover:bg-slate-50 dark:hover:bg-[#111c32] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <i className="material-symbols-outlined text-lg">download</i>
                Export
                <i className="material-symbols-outlined text-sm">
                    {isOpen ? "expand_less" : "expand_more"}
                </i>
            </button>

            {isOpen && (
                <>
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 z-10"
                        onClick={() => setIsOpen(false)}
                    />

                    {/* Dropdown */}
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#0c1427] border border-slate-200 dark:border-[#1f2a44] rounded-xl shadow-lg z-20 overflow-hidden">
                        {onExportPDF && (
                            <button
                                type="button"
                                onClick={() => {
                                    onExportPDF();
                                    setIsOpen(false);
                                }}
                                className="w-full flex items-center gap-3 px-4 py-3 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#111c32] transition-colors"
                            >
                                <i className="material-symbols-outlined text-lg text-red-500">
                                    picture_as_pdf
                                </i>
                                Export ke PDF
                            </button>
                        )}
                        {onExportExcel && (
                            <button
                                type="button"
                                onClick={() => {
                                    onExportExcel();
                                    setIsOpen(false);
                                }}
                                className="w-full flex items-center gap-3 px-4 py-3 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#111c32] transition-colors"
                            >
                                <i className="material-symbols-outlined text-lg text-emerald-500">
                                    table_chart
                                </i>
                                Export ke Excel
                            </button>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default ExportButton;
