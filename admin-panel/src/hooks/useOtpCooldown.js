import { useState, useEffect, useCallback } from "react";

export function useOtpCooldown(defaultSeconds = 60) {
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const startCooldown = useCallback(
    (seconds = defaultSeconds) => {
      setSecondsLeft(Math.max(0, seconds));
    },
    [defaultSeconds]
  );

  const resetCooldown = useCallback(() => {
    setSecondsLeft(0);
  }, []);

  return {
    secondsLeft,
    isCoolingDown: secondsLeft > 0,
    startCooldown,
    resetCooldown,
  };
}
