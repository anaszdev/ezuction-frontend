// src/features/live-auction/hooks/useLiveCountdown.ts
import { useState, useEffect } from "react";

export const useLiveCountdown = (endAt: string) => {
  const [timeLeftMs, setTimeLeftMs] = useState<number>(0);
  const [isExtended, setIsExtended] = useState<boolean>(false);

  useEffect(() => {
    let lastEndMs = new Date(endAt).getTime();

    const checkTime = () => {
      const now = Date.now();
      const diff = new Date(endAt).getTime() - now;

      // كشف هل تم تمديد الوقت (Soft Close Effect)
      if (new Date(endAt).getTime() > lastEndMs) {
        setIsExtended(true);
        setTimeout(() => setIsExtended(false), 3000); // إطفاء أنيميشن التمديد بعد 3 ثوانٍ
        lastEndMs = new Date(endAt).getTime();
      }

      setTimeLeftMs(Math.max(0, diff));
    };

    checkTime();
    const interval = setInterval(checkTime, 200);

    return () => clearInterval(interval);
  }, [endAt]);

  const secondsTotal = Math.floor(timeLeftMs / 1000);
  const minutes = Math.floor(secondsTotal / 60);
  const seconds = secondsTotal % 60;
  const milliseconds = Math.floor((timeLeftMs % 1000) / 100);

  return {
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
    milliseconds,
    isExpired: timeLeftMs <= 0,
    isExtended,
    isCritical: secondsTotal <= 30, // التحول للون الأحمر عند تبقي 30 ثانية أو أقل
  };
};
