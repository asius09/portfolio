"use client";
import dynamic from "next/dynamic";

const Sequence = dynamic(
  () => import("./Sequence").then((module) => module.Sequence),
  { ssr: false },
);

export function DeferredSequence() {
  return <Sequence />;
}
