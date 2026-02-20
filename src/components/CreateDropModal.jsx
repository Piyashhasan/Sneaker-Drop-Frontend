"use client";

import { api } from "@/libs/api";
import { useState } from "react";
import { toast } from "sonner";

export const CreateDropModal = ({ onCreated, onClose }) => {
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    totalStock: "",
    startsAt: "",
    endsAt: "",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { ok, data } = await api.post("/api/drops", {
        ...form,
        price: parseFloat(form.price),
        totalStock: parseInt(form.totalStock),
        startsAt: form.startsAt || undefined,
        endsAt: form.endsAt || undefined,
      });
      if (ok) {
        toast.success(`Drop "${data.data.name}" created!`);
        onCreated(data.data);
        onClose();
      } else {
        toast.error(data.message || "Failed to create drop");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  };

  const field = (label, key, type = "text", props = {}) => (
    <div>
      <label className="block text-xs font-semibold text-gray-400 mb-1">
        {label}
      </label>
      <input
        type={type}
        value={form[key]}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white
          focus:outline-none focus:border-indigo-500 transition-colors"
        {...props}
      />
    </div>
  );

  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-bold mb-4 text-white">Create New Drop</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {field("Sneaker Name *", "name", "text", {
            required: true,
            placeholder: "Air Jordan 1 Retro High OG",
          })}
          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white
                focus:outline-none focus:border-indigo-500 transition-colors resize-none"
              rows={2}
              placeholder="Optional description..."
            />
          </div>
          <div className="flex gap-3">
            <div className="w-full">
              {field("Price ($) *", "price", "number", {
                required: true,
                min: 0.01,
                step: 0.01,
                placeholder: "180.00",
              })}
            </div>
            <div className="w-full">
              {field("Total Stock *", "totalStock", "number", {
                required: true,
                min: 1,
                placeholder: "100",
              })}
            </div>
          </div>
          <div>{field("Starts At", "startsAt", "datetime-local")}</div>
          <div>{field("Ends At", "endsAt", "datetime-local")}</div>

          <div className="flex gap-3 mt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-xl text-sm text-gray-400 bg-gray-800 hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-500
                disabled:bg-gray-800 disabled:text-gray-600 transition-colors flex items-center justify-center gap-2"
            >
              {loading ? "Creating..." : "Create Drop"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
