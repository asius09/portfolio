"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./Footer.module.css";
import { setFaviconOverride } from "../../lib/favicon";
import { sound } from "../../lib/sound";

const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  hour: "numeric",
  minute: "2-digit",
});
import { lake } from "./lake";
export function Treeline() {
  const [time, setTime] = useState("");
  const scene = useRef<HTMLCanvasElement>(null);
  const engine = useRef<ReturnType<typeof lake> | null>(null);
  useEffect(() => {
    let timer: number;
    function tick() {
      setTime(clock.format(new Date()));
      timer = window.setTimeout(tick, 60000 - (Date.now() % 60000));
    }
    tick();
    engine.current = lake(scene.current!);
    return () => {
      clearTimeout(timer);
      engine.current?.dispose();
    };
  }, []);
  return (
    <>
      <div className={styles.time}>
        <span>
          New Delhi · <time>{time}</time> IST
        </span>
      </div>
      <div className={styles.landscape}>
        <canvas
          ref={scene}
          className={styles.scene}
          aria-hidden="true"
          onPointerMove={(e) =>
            engine.current?.interact(
              e.nativeEvent.offsetX,
              e.nativeEvent.offsetY,
              false,
            )
          }
          onPointerLeave={() => engine.current?.leave()}
          onClick={(e) => {
            sound.splash();
            engine.current?.interact(
              e.nativeEvent.offsetX,
              e.nativeEvent.offsetY,
              true,
            );
          }}
        />
        <button
          type="button"
          className={styles.angler}
          aria-label="Fish with Luffy"
          onClick={() => {
            sound.cast();
            setFaviconOverride("luffy");
            window.setTimeout(() => setFaviconOverride(null), 900);
            engine.current?.cast();
          }}
        />
      </div>
    </>
  );
}
