"use client";

import { useEffect } from "react";
import { mountFaviconController } from "../../lib/favicon";

export function FaviconSync() {
  useEffect(() => mountFaviconController(), []);
  return null;
}
