import { useEffect, useState } from "react";

type AnimatedNumberProps = {
  value: number;
  duration?: number;
  suffix?: string;
};

export default function AnimatedNumber({
  value,
  duration = 1200,
  suffix = "",
}: AnimatedNumberProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {

    const startTime = performance.now();

    function animate(now: number) {
      const progress = Math.min(
        (now - startTime) / duration,
        1
      );

      const current = Math.floor(
        progress * value
      );

      setDisplayValue(current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    }

    requestAnimationFrame(animate);

    return () => {
      // Cleanup if needed
    };
  }, [value, duration]);

  return (
    <>
      {displayValue.toLocaleString()}
      {suffix}
    </>
  );
}
