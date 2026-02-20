"use client";

import { useState } from "react";

export const UserNameModal = ({ onSave }) => {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    const trimmed = username.trim();
    if (trimmed.length < 2) {
      setError("Username must be at least 2 characters.");
      return;
    }
    if (trimmed.length > 64) {
      setError("Username must be under 64 characters.");
      return;
    }
    setLoading(true);
    setError("");
    await onSave(trimmed);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-8 w-full max-w-sm mx-4 shadow-2xl">
        <div className="text-center mb-6">
          <span className="text-4xl">👟</span>
          <h2 className="text-xl font-black text-white mt-3">
            Choose Your Username
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            This will appear on the activity feed when you snag a drop.
          </p>
        </div>

        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          placeholder="e.g. sneakerhead99"
          maxLength={64}
          className="w-full px-4 py-3 rounded-xl bg-gray-800 border border-gray-700
            text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500
            focus:ring-1 focus:ring-indigo-500 transition text-sm"
          autoFocus
        />

        {error && (
          <p className="text-red-400 text-xs mt-2 text-center">{error}</p>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading || username.trim().length < 2}
          className="mt-4 w-full py-3 rounded-xl font-bold text-sm bg-indigo-600
            hover:bg-indigo-500 disabled:bg-gray-700 disabled:text-gray-500
            disabled:cursor-not-allowed transition-colors"
        >
          {loading ? "Setting up..." : "Let's Go →"}
        </button>
      </div>
    </div>
  );
};
