"use client";

import { timeAgo } from "@/utils/utils";

export const ActivityFeed = ({ purchases }) => {
  if (!purchases || purchases.length === 0) return null;

  return (
    <div className="border-t border-gray-800 pt-3">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
        🔥 Recent Buyers
      </p>
      <ul className="flex flex-col gap-1.5">
        {purchases.map((purchase) => (
          <li
            key={purchase.id}
            className="flex items-center gap-2 text-xs text-gray-400"
          >
            {/* Avatar-style initial */}
            <span
              className="w-5 h-5 rounded-full bg-indigo-700 flex items-center
                justify-center text-white font-bold text-[10px] shrink-0"
            >
              {purchase.buyer?.username?.[0]?.toUpperCase() ?? "?"}
            </span>
            <span className="font-medium text-gray-300 truncate max-w-[100px]">
              {purchase.buyer?.username ?? "Anonymous"}
            </span>
            <span className="ml-auto text-gray-600 shrink-0">
              {timeAgo(purchase.purchasedAt)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};
