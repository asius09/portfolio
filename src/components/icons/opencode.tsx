import React from "react";

export const OpenCodeIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 240 300"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path d="M180 240H60V120H180V240Z" fill="currentColor" fillOpacity={0.35} />
    <path d="M180 60H60V240H180V60ZM240 300H0V0H240V300Z" fill="currentColor" />
  </svg>
);
