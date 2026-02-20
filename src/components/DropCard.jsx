"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { useCountdown } from "../hooks/useCountdown";
import Spinner from "../shared/Spinner";
import StockBadge from "../shared/StockBadge";
import CountdownBar from "../shared/CountdownBar";
import { ActivityFeed } from "./ActivityFeed";
import { isDropActive } from "../utils/utils";
import { api } from "@/libs/api";
import { getSessionId, getUser } from "@/helper/session";

export const DropCard = ({ drop: initialDrop }) => {
  const [drop, setDrop] = useState(initialDrop);
  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [purchasing, setPurchasing] = useState(false);

  const secondsLeft = useCountdown(reservation?.expiresAt);

  useEffect(() => {
    setDrop(initialDrop);
  }, [initialDrop]);

  useEffect(() => {
    const sessionId = getSessionId();
    if (!sessionId) return;
    api
      .get(`/api/drops/${drop.id}/reservation?sessionId=${sessionId}`)
      .then((res) => {
        if (res.success && res.data) setReservation(res.data);
      });
  }, [drop.id]);

  useEffect(() => {
    if (!reservation || secondsLeft !== 0) return;
    const timeout = setTimeout(() => {
      setReservation(null);
      toast.info("Your reservation expired. The item is back in stock.");
    }, 1500);
    return () => clearTimeout(timeout);
  }, [secondsLeft, reservation]);

  const handleReserve = useCallback(async () => {
    const sessionId = getSessionId();
    setLoading(true);
    try {
      const { ok, data } = await api.post(`/api/drops/${drop.id}/reserve`, {
        sessionId,
      });
      if (ok) {
        setReservation(data.data.reservation);
        setDrop(data.data.drop);
        toast.success("Item reserved! Complete purchase within 60 seconds.");
      } else {
        toast.error(data.message || "Reservation failed");
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [drop.id]);

  const handlePurchase = useCallback(async () => {
    const sessionId = getSessionId();
    const user = getUser();

    if (!user) {
      toast.error("No user session found. Please refresh.");
      return;
    }

    setPurchasing(true);

    let payload = {
      sessionId,
      userId: user.id,
    };

    try {
      const { ok, data } = await api.post(`/api/drops/${drop.id}/purchase`, {
        payload,
      });

      if (ok) {
        setReservation(null);
        setDrop(data.data.drop);

        const newPurchase = {
          id: data.data.purchase.id,
          purchasedAt: data.data.purchase.purchasedAt,
          buyer: { id: user.id, username: user.username },
        };
        setDrop((prev) => ({
          ...prev,
          purchases: [newPurchase, ...(prev.purchases ?? [])].slice(0, 3),
        }));
        toast.success("🎉 Purchase complete! Enjoy your kicks.");
      } else {
        toast.error(data.message || "Purchase failed");
        if (data.message?.includes("expired")) setReservation(null);
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setPurchasing(false);
    }
  }, [drop.id]);

  const soldPct =
    drop.totalStock > 0
      ? ((drop.soldStock + drop.reservedStock) / drop.totalStock) * 100
      : 0;

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 flex flex-col gap-4 hover:border-gray-600 transition-colors">
      {/* -- header -- */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-white leading-tight">
            {drop.name}
          </h2>
          {drop.description && (
            <p className="text-sm text-gray-400 mt-1">{drop.description}</p>
          )}
        </div>
        <StockBadge available={drop.availableStock} />
      </div>

      {/* -- price -- */}
      <div className="text-2xl font-black text-white">
        ${parseFloat(drop.price).toFixed(2)}
      </div>

      {/* -- stock bar -- */}
      <div>
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>{drop.soldStock} sold</span>
          <span>{drop.reservedStock} reserved</span>
          <span>{drop.availableStock} available</span>
        </div>
        <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-600 rounded-full transition-all duration-500"
            style={{ width: `${soldPct}%` }}
          />
        </div>
        <div className="text-xs text-gray-600 mt-1 text-right">
          {drop.totalStock} total units
        </div>
      </div>

      {/* -- countdown -- */}
      {reservation && reservation.expiresAt && secondsLeft > 0 && (
        <CountdownBar secondsLeft={secondsLeft} />
      )}

      {/* -- ativity feed -- */}
      <ActivityFeed purchases={drop.purchases} />

      {/* -- button -- */}
      <div className="mt-auto flex flex-col gap-2">
        {!reservation ? (
          <button
            onClick={handleReserve}
            disabled={
              loading || drop.availableStock === 0 || !isDropActive(drop)
            }
            className="w-full py-3 px-4 rounded-xl font-bold text-sm transition-all
              bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700
              disabled:bg-gray-800 disabled:text-gray-600 disabled:cursor-not-allowed
              flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Spinner /> Reserving...
              </>
            ) : drop.availableStock === 0 ? (
              "Sold Out"
            ) : !isDropActive(drop) ? (
              "Drop Not Active"
            ) : (
              "Reserve Now"
            )}
          </button>
        ) : (
          <button
            onClick={handlePurchase}
            disabled={purchasing || secondsLeft === 0}
            className="w-full py-3 px-4 rounded-xl font-bold text-sm transition-all
              bg-green-600 hover:bg-green-500 active:bg-green-700
              disabled:bg-gray-800 disabled:text-gray-600 disabled:cursor-not-allowed
              flex items-center justify-center gap-2"
          >
            {purchasing ? (
              <>
                <Spinner /> Processing...
              </>
            ) : (
              "Complete Purchase"
            )}
          </button>
        )}
      </div>

      {/* -- drop time -- */}
      <div className="text-xs text-gray-600">
        Drop started {new Date(drop.startsAt).toLocaleString()}
        {drop.endsAt && ` · Ends ${new Date(drop.endsAt).toLocaleString()}`}
      </div>
    </div>
  );
};
