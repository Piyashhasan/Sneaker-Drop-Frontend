export default function CountdownBar({ secondsLeft }) {
  const pct = (secondsLeft / 60) * 100;

  const color =
    secondsLeft <= 10
      ? "bg-red-500"
      : secondsLeft <= 30
        ? "bg-yellow-500"
        : "bg-green-500";

  return (
    <div className="mt-2">
      <div className="flex justify-between text-xs text-gray-400 mb-1">
        <span>Reservation expires in</span>
        <span
          className={
            secondsLeft <= 10 ? "text-red-400 font-bold animate-pulse" : ""
          }
        >
          {secondsLeft}s
        </span>
      </div>
      <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} transition-all duration-1000 ease-linear`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
