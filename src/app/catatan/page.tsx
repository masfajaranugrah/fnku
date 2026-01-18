"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "sonner";

type Note = {
    id: string;
    title: string;
    content: string;
    status: "todo" | "in_progress" | "done";
    color: string;
    priority: number;
    createdAt: string;
    userId: string;
};

interface Member {
    id: string;
    firstName: string;
}

const colorOptions = [
    { value: "yellow", bg: "bg-yellow-100", border: "border-yellow-300", text: "text-yellow-800" },
    { value: "pink", bg: "bg-pink-100", border: "border-pink-300", text: "text-pink-800" },
    { value: "blue", bg: "bg-blue-100", border: "border-blue-300", text: "text-blue-800" },
    { value: "green", bg: "bg-green-100", border: "border-green-300", text: "text-green-800" },
];

const getColorClasses = (color: string) => {
    return colorOptions.find((c) => c.value === color) || colorOptions[0];
};

const columns = [
    { id: "todo", title: "📝 To Do", color: "bg-gray-100 dark:bg-gray-800" },
    { id: "in_progress", title: "⏳ In Progress", color: "bg-blue-50 dark:bg-blue-900/30" },
    { id: "done", title: "✅ Done", color: "bg-green-50 dark:bg-green-900/30" },
];

export default function CatatanPage() {
    const [notes, setNotes] = useState<Note[]>([]);
    const [memberMap, setMemberMap] = useState<Record<string, Member>>({});
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingNote, setEditingNote] = useState<Note | null>(null);
    const [formData, setFormData] = useState({
        title: "",
        content: "",
        color: "yellow",
    });

    const fetchNotes = async () => {
        try {
            const res = await axios.get("/api/catatan");
            const data = res.data.data || [];
            setNotes(data);

            // Fetch creators info
            const userIds = Array.from(new Set(data.map((n: any) => n.userId).filter(Boolean))) as string[];
            if (userIds.length > 0) {
                const memberResults = await Promise.all(
                    userIds.map(async (id) => {
                        try {
                            const res = await axios.get(`/api/member/${id}`);
                            return { id, member: res.data.data?.data || res.data.data };
                        } catch {
                            return { id, member: { id, firstName: "Unknown" } };
                        }
                    })
                );

                const map: Record<string, Member> = {};
                memberResults.forEach((item: any) => {
                    map[item.id] = item.member;
                });
                setMemberMap(map);
            }
        } catch (error) {
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotes();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.title.trim()) {
            toast.error("Judul catatan wajib diisi");
            return;
        }

        try {
            if (editingNote) {
                await axios.put("/api/catatan", {
                    id: editingNote.id,
                    ...formData,
                });
                toast.success("Catatan diperbarui");
            } else {
                await axios.post("/api/catatan", {
                    ...formData,
                    status: "todo",
                });
                toast.success("Catatan ditambahkan");
            }
            setShowModal(false);
            setFormData({ title: "", content: "", color: "yellow" });
            setEditingNote(null);
            fetchNotes();
        } catch (error) {
            toast.error("Gagal menyimpan catatan");
        }
    };

    const handleStatusChange = async (note: Note, newStatus: string) => {
        try {
            await axios.put("/api/catatan", {
                id: note.id,
                status: newStatus,
            });
            fetchNotes();
        } catch (error) {
            toast.error("Gagal memindahkan catatan");
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Hapus catatan ini?")) return;
        try {
            await axios.delete(`/api/catatan?id=${id}`);
            toast.success("Catatan dihapus");
            fetchNotes();
        } catch (error) {
            toast.error("Gagal menghapus catatan");
        }
    };

    const openEditModal = (note: Note) => {
        setEditingNote(note);
        setFormData({
            title: note.title,
            content: note.content,
            color: note.color,
        });
        setShowModal(true);
    };

    const getNotesByStatus = (status: string) => {
        return notes.filter((n) => n.status === status);
    };

    if (loading) {
        return (
            <div className="p-6">
                <div className="animate-pulse space-y-4">
                    <div className="h-8 bg-gray-200 rounded w-48" />
                    <div className="grid grid-cols-3 gap-4">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="h-64 bg-gray-200 rounded-lg" />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                        Papan Catatan
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                        Kelola tugas dan catatan tim dengan mudah
                    </p>
                </div>
                <button
                    onClick={() => {
                        setEditingNote(null);
                        setFormData({ title: "", content: "", color: "yellow" });
                        setShowModal(true);
                    }}
                    className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-medium flex items-center gap-2 transition-colors"
                >
                    <i className="material-symbols-outlined !text-xl">add</i>
                    Tambah Catatan
                </button>
            </div>

            {/* Kanban Board */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {columns.map((column) => (
                    <div
                        key={column.id}
                        className={`${column.color} rounded-xl p-4 min-h-[400px]`}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-semibold text-gray-700 dark:text-gray-200">
                                {column.title}
                            </h2>
                            <span className="px-2 py-1 bg-white dark:bg-gray-700 rounded-full text-xs font-medium">
                                {getNotesByStatus(column.id).length}
                            </span>
                        </div>

                        <div className="space-y-3">
                            {getNotesByStatus(column.id).map((note) => {
                                const colors = getColorClasses(note.color);
                                return (
                                    <div
                                        key={note.id}
                                        className={`${colors.bg} ${colors.border} border-2 rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow cursor-pointer group`}
                                    >
                                        <div className="flex items-start justify-between">
                                            <h3 className={`font-medium ${colors.text}`}>
                                                {note.title}
                                            </h3>
                                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                                                <button
                                                    onClick={() => openEditModal(note)}
                                                    className="p-1 hover:bg-white/50 rounded"
                                                >
                                                    <i className="material-symbols-outlined !text-lg text-gray-600">
                                                        edit
                                                    </i>
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(note.id)}
                                                    className="p-1 hover:bg-white/50 rounded"
                                                >
                                                    <i className="material-symbols-outlined !text-lg text-red-500">
                                                        delete
                                                    </i>
                                                </button>
                                            </div>
                                        </div>
                                        {note.content && (
                                            <p className="text-sm text-gray-600 mt-2 line-clamp-3">
                                                {note.content}
                                            </p>
                                        )}

                                        <div className="mt-2 pt-2 border-t border-gray-200/50 flex justify-between items-center">
                                            <p className="text-xs text-gray-500 italic">
                                                by :   {memberMap[note.userId]?.firstName || "Unknown"}
                                            </p>
                                        </div>

                                        {/* Status buttons */}
                                        <div className="flex gap-1 mt-3 pt-2 border-t border-gray-200/50">
                                            {column.id !== "todo" && (
                                                <button
                                                    onClick={() => handleStatusChange(note, column.id === "done" ? "in_progress" : "todo")}
                                                    className="text-xs px-2 py-1 bg-white/70 hover:bg-white rounded text-gray-600"
                                                >
                                                    ← Kembali
                                                </button>
                                            )}
                                            {column.id !== "done" && (
                                                <button
                                                    onClick={() => handleStatusChange(note, column.id === "todo" ? "in_progress" : "done")}
                                                    className="text-xs px-2 py-1 bg-white/70 hover:bg-white rounded text-gray-600 ml-auto"
                                                >
                                                    Lanjut →
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}

                            {getNotesByStatus(column.id).length === 0 && (
                                <div className="text-center py-8 text-gray-400">
                                    <i className="material-symbols-outlined text-4xl mb-2">note_stack</i>
                                    <p className="text-sm">Belum ada catatan</p>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-[#0c1427] rounded-xl p-6 w-full max-w-md mx-4">
                        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
                            {editingNote ? "Edit Catatan" : "Tambah Catatan"}
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Judul
                                </label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-[#1f2a44] text-gray-800 dark:text-white"
                                    placeholder="Judul catatan..."
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Isi Catatan
                                </label>
                                <textarea
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                    rows={4}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-[#1f2a44] text-gray-800 dark:text-white"
                                    placeholder="Tulis catatan..."
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Warna
                                </label>
                                <div className="flex gap-2">
                                    {colorOptions.map((color) => (
                                        <button
                                            key={color.value}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, color: color.value })}
                                            className={`w-8 h-8 rounded-full ${color.bg} ${color.border} border-2 ${formData.color === color.value ? "ring-2 ring-primary-500 ring-offset-2" : ""
                                                }`}
                                        />
                                    ))}
                                </div>
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg"
                                >
                                    {editingNote ? "Simpan" : "Tambah"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
