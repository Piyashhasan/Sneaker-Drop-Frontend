import { useState, useEffect } from "react";

export const useCountdown = (expiresAt) => {
  const getSecondsLeft = () => {
    if (!expiresAt) return 0;
    return Math.max(0, Math.ceil((new Date(expiresAt) - Date.now()) / 1000));
  };

  const [secondsLeft, setSecondsLeft] = useState(getSecondsLeft);

  useEffect(() => {
    setSecondsLeft(getSecondsLeft());

    if (!expiresAt) return;

    const interval = setInterval(() => {
      const diff = Math.max(
        0,
        Math.ceil((new Date(expiresAt) - Date.now()) / 1000),
      );
      setSecondsLeft(diff);
      if (diff <= 0) clearInterval(interval);
    }, 1000);

    return () => clearInterval(interval);
  }, [expiresAt]);

  return secondsLeft;
};
