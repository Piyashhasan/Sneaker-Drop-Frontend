"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { DropCard } from "../components/DropCard";
import { CreateDropModal } from "../components/CreateDropModal";
import { UserNameModal } from "../components/UserNameModal";
import { api } from "@/libs/api";
import { getUser, saveUser } from "@/helper/session";
import { getSocket } from "@/helper/socket";

export default function HomePage() {
  const [drops, setDrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [connected, setConnected] = useState(false);

  const [user, setUser] = useState(() => getUser());

  const fetchDrops = useCallback(async () => {
    const res = await api.get("/api/drops");

    if (res.success) setDrops(res.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchDrops();
  }, [fetchDrops]);

  // -- Socket connection --
  useEffect(() => {
    const socket = getSocket();

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socket.on("stock:update", ({ drop, reason }) => {
      setDrops((prev) =>
        prev.map((d) => (d.id === drop.id ? { ...d, ...drop } : d)),
      );
      if (reason === "reservation_expired") {
        toast.info(`Stock updated: a reservation on "${drop.name}" expired`);
      }
    });

    // -- live feed update from another user's purchase --
    socket.on("feed:update", ({ dropId, buyer, purchasedAt }) => {
      setDrops((prev) =>
        prev.map((d) => {
          if (d.id !== dropId) return d;
          const newPurchase = {
            id: `${dropId}-${Date.now()}`,
            purchasedAt,
            buyer,
          };
          return {
            ...d,
            purchases: [newPurchase, ...(d.purchases ?? [])].slice(0, 3),
          };
        }),
      );
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("stock:update");
      socket.off("feed:update");
    };
  }, []);

  // -- User name save handler --
  const handleUsernameSave = async (username) => {
    const { ok, data } = await api.registerUser(username);

    if (ok && data.success) {
      saveUser(data.data);
      setUser(data.data);
    } else {
      throw new Error(data.message || "Could not register username");
    }
  };

  const handleDropCreated = (newDrop) => {
    setDrops((prev) => [newDrop, ...prev]);
  };

  return (
    <div className="min-h-screen bg-gray-950">
      {/* -- user modal -- */}
      {!user && (
        <UserNameModal
          onSave={async (username) => {
            try {
              await handleUsernameSave(username);
            } catch (err) {
              throw err;
            }
          }}
        />
      )}

      {/* -- Header -- */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">👟</span>
            <div>
              <h1 className="text-lg font-black text-white tracking-tight">
                SNEAKER DROP
              </h1>
              <p className="text-xs text-gray-500">Limited Edition Releases</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* -- show who's logged in -- */}
            {user && (
              <span className="text-xs text-gray-400">
                👤{" "}
                <span className="text-white font-semibold">
                  {user.username}
                </span>
              </span>
            )}

            <div className="flex items-center gap-1.5 text-xs text-gray-400">
              <span
                className={`inline-block w-2 h-2 rounded-full ${
                  connected ? "bg-green-400 animate-pulse" : "bg-red-500"
                }`}
              />
              {connected ? "Live" : "Reconnecting..."}
            </div>

            <button
              onClick={() => setShowCreate(true)}
              className="px-4 py-2 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-500 transition-colors"
            >
              + New Drop
            </button>
          </div>
        </div>
      </header>

      {/* -- drop card section -- */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-gray-900 rounded-2xl p-6 animate-pulse h-64"
              />
            ))}
          </div>
        ) : drops.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-6xl mb-4">👟</p>
            <h2 className="text-xl font-bold text-gray-300">No drops yet</h2>
            <p className="text-gray-500 mt-2 mb-6">
              Create your first drop to get started
            </p>
            <button
              onClick={() => setShowCreate(true)}
              className="px-6 py-3 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-500 transition-colors"
            >
              Create Drop
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-widest">
                Active Drops ({drops.length})
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {drops.map((drop) => (
                <DropCard key={drop.id} drop={drop} />
              ))}
            </div>
          </>
        )}
      </main>

      {/* -- drop create modal -- */}
      {showCreate && (
        <CreateDropModal
          onCreated={handleDropCreated}
          onClose={() => setShowCreate(false)}
        />
      )}
    </div>
  );
}
