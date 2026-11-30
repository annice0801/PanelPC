"use client";

import { useEffect, useRef, useState } from "react";

/** 長按偵測：按住 ms 毫秒後觸發 onDone；放開時 cancel() 回傳「是否在完成前放開」 */
export function useHold(ms: number, onDone: () => void) {
  const [p, setP] = useState(0);
  const raf = useRef<number | null>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  useEffect(
    () => () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    },
    [],
  );
  const begin = () => {
    const start = performance.now();
    const tick = () => {
      const v = Math.min(1, (performance.now() - start) / ms);
      setP(v);
      if (v >= 1) {
        raf.current = null;
        setP(0);
        done.current();
        return;
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const cancel = () => {
    const was = raf.current !== null;
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = null;
    setP(0);
    return was;
  };
  return { p, begin, cancel };
}
