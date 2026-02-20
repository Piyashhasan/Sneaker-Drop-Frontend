export default function StockBadge({ available }) {
  const color =
    available === 0
      ? "bg-red-900 text-red-300"
      : available <= 5
        ? "bg-orange-900 text-orange-300"
        : "bg-green-900 text-green-300";

  return (
    <span
      className={`text-xs font-bold px-2 py-1 rounded-full ${color} transition-all duration-300`}
    >
      {available === 0 ? "SOLD OUT" : `${available} left`}
    </span>
  );
}
