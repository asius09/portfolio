// Tech stack simple list:
// Node.js, Express.js, MongoDB, Expo, React Native, YAML, AWS EC2, React, Next.js, TypeScript, TailwindCSS, Framer Motion, JavaScript, HTML, CSS, Supabase, Vercel, Three.js

import { Antigravity } from "@/components/icons/antigravity";
import { CursorIcon } from "@/components/icons/cursor";
import { OpenCodeIcon } from "@/components/icons/opencode";
import { T3CodeIcon } from "@/components/icons/t3code";
import {
  IconBrandCss3,
  IconBrandFramerMotion,
  IconBrandHtml5,
  IconBrandJavascript,
  IconBrandNextjs,
  IconBrandReact,
  IconBrandSupabase,
  IconBrandTailwind,
  IconBrandThreejs,
  IconBrandTypescript,
  IconBrandVercel,
  IconBrandNodejs,
  IconBrandOpenai,
} from "@tabler/icons-react";
import { SiClaude } from "react-icons/si";

import {
  IconBrandMongodb,
  IconBrandReactNative,
  IconBrandAws,
} from "@tabler/icons-react";

import {
  SiExpo,
  SiExpress,
  SiC,
  SiCplusplus,
  SiPython,
  SiDocker,
  SiGit,
  SiGithub,
  SiNginx,
  SiPostgresql,
  SiHono,
  SiPayloadcms,
  SiShopify,
  SiVitest,
  SiNpm,
  SiYaml,
  SiZedindustries,
} from "react-icons/si";

export const stackItems = [
  {
    key: "nodejs",
    label: "Node.js",
    icon: IconBrandNodejs,
    className: "text-emerald-600 dark:text-emerald-400",
  },
  {
    key: "expressjs",
    label: "Express.js",
    icon: SiExpress,
    className: "text-neutral-700 dark:text-neutral-300",
  },
  {
    key: "mongodb",
    label: "MongoDB",
    icon: IconBrandMongodb,
    className: "text-emerald-600 dark:text-emerald-500",
  },
  {
    key: "expo",
    label: "Expo",
    icon: SiExpo,
    className: "text-neutral-800 dark:text-neutral-200",
  },
  {
    key: "reactnative",
    label: "React Native",
    icon: IconBrandReactNative,
    className: "text-blue-600 dark:text-blue-400",
  },
  {
    key: "awsec2",
    label: "AWS EC2",
    icon: IconBrandAws,
    className: "text-amber-600 dark:text-orange-400",
  },
  {
    key: "react",
    label: "React",
    icon: IconBrandReact,
    className: "text-cyan-600 dark:text-cyan-400",
  },
  {
    key: "nextjs",
    label: "Next.js",
    icon: IconBrandNextjs,
    className: "text-foreground",
  },
  {
    key: "typescript",
    label: "TypeScript",
    icon: IconBrandTypescript,
    className: "text-blue-600 dark:text-blue-400",
  },
  {
    key: "tailwind",
    label: "TailwindCSS",
    icon: IconBrandTailwind,
    className: "text-teal-600 dark:text-teal-300",
  },
  {
    key: "framer",
    label: "Framer Motion",
    icon: IconBrandFramerMotion,
    className: "text-pink-600 dark:text-pink-400",
  },
  {
    key: "javascript",
    label: "JavaScript",
    icon: IconBrandJavascript,
    className: "text-amber-500 dark:text-yellow-300",
  },
  {
    key: "html",
    label: "HTML",
    icon: IconBrandHtml5,
    className: "text-orange-600 dark:text-orange-400",
  },
  {
    key: "css",
    label: "CSS",
    icon: IconBrandCss3,
    className: "text-blue-600 dark:text-blue-400",
  },
  {
    key: "supabase",
    label: "Supabase",
    icon: IconBrandSupabase,
    className: "text-emerald-600 dark:text-emerald-400",
  },
  {
    key: "vercel",
    label: "Vercel",
    icon: IconBrandVercel,
    className: "text-foreground",
  },
  {
    key: "threejs",
    label: "Three.js",
    icon: IconBrandThreejs,
    className: "text-indigo-600 dark:text-indigo-400",
  },
  {
    key: "Antigravity",
    label: "Antigravity",
    icon: Antigravity,
    className: "",
  },
];

export const stackGroups = [
  {
    title: "AI & Workflows",
    items: [
      {
        key: "claude",
        label: "Claude",
        icon: SiClaude,
        className: "text-amber-600 dark:text-amber-400",
      },
      {
        key: "codex",
        label: "Codex",
        icon: IconBrandOpenai,
        className: "text-foreground",
      },
      {
        key: "opencode",
        label: "OpenCode",
        icon: OpenCodeIcon,
        className: "text-foreground",
      },
      {
        key: "t3code",
        label: "T3 Code",
        icon: T3CodeIcon,
        className: "text-foreground",
      },
      {
        key: "cursor",
        label: "Cursor",
        icon: CursorIcon,
        className: "text-foreground",
      },
      {
        key: "zed",
        label: "Zed",
        icon: SiZedindustries,
        className: "text-foreground",
      },
      {
        key: "Antigravity",
        label: "Antigravity",
        icon: Antigravity,
        className: "text-foreground",
      },
    ],
  },
  {
    title: "Frontend & Mobile",
    items: [
      {
        key: "react",
        label: "React",
        icon: IconBrandReact,
        className: "text-cyan-600 dark:text-cyan-400",
      },
      {
        key: "reactnative",
        label: "React Native",
        icon: IconBrandReactNative,
        className: "text-blue-600 dark:text-blue-400",
      },
      {
        key: "expo",
        label: "Expo",
        icon: SiExpo,
        className: "text-neutral-800 dark:text-neutral-200",
      },
      {
        key: "typescript",
        label: "TypeScript",
        icon: IconBrandTypescript,
        className: "text-blue-600 dark:text-blue-400",
      },
      {
        key: "tailwind",
        label: "TailwindCSS",
        icon: IconBrandTailwind,
        className: "text-teal-600 dark:text-teal-300",
      },
      {
        key: "framer",
        label: "Framer Motion",
        icon: IconBrandFramerMotion,
        className: "text-pink-600 dark:text-pink-400",
      },
      {
        key: "threejs",
        label: "Three.js",
        icon: IconBrandThreejs,
        className: "text-indigo-600 dark:text-indigo-400",
      },
      {
        key: "javascript",
        label: "JavaScript",
        icon: IconBrandJavascript,
        className: "text-amber-500 dark:text-yellow-300",
      },
      {
        key: "html",
        label: "HTML",
        icon: IconBrandHtml5,
        className: "text-orange-600 dark:text-orange-400",
      },
      {
        key: "css",
        label: "CSS",
        icon: IconBrandCss3,
        className: "text-blue-600 dark:text-blue-400",
      },
      {
        key: "nextjs",
        label: "Next.js",
        icon: IconBrandNextjs,
        className: "text-foreground",
      },
    ],
  },
  {
    title: "Backend & Cloud",
    items: [
      { key: "c", label: "C", icon: SiC, className: "text-foreground" },
      {
        key: "cpp",
        label: "C++",
        icon: SiCplusplus,
        className: "text-foreground",
      },
      {
        key: "python",
        label: "Python",
        icon: SiPython,
        className: "text-foreground",
      },
      {
        key: "docker",
        label: "Docker",
        icon: SiDocker,
        className: "text-foreground",
      },
      { key: "git", label: "Git", icon: SiGit, className: "text-foreground" },
      {
        key: "github",
        label: "GitHub",
        icon: SiGithub,
        className: "text-foreground",
      },
      {
        key: "nginx",
        label: "Nginx",
        icon: SiNginx,
        className: "text-foreground",
      },
      {
        key: "postgres",
        label: "PostgreSQL",
        icon: SiPostgresql,
        className: "text-foreground",
      },
      {
        key: "hono",
        label: "Hono",
        icon: SiHono,
        className: "text-foreground",
      },
      {
        key: "payload",
        label: "Payload CMS",
        icon: SiPayloadcms,
        className: "text-foreground",
      },
      {
        key: "shopify",
        label: "Shopify",
        icon: SiShopify,
        className: "text-foreground",
      },
      {
        key: "vitest",
        label: "Vitest",
        icon: SiVitest,
        className: "text-foreground",
      },
      { key: "npm", label: "npm", icon: SiNpm, className: "text-foreground" },
      {
        key: "yaml",
        label: "YAML",
        icon: SiYaml,
        className: "text-foreground",
      },
      {
        key: "nodejs",
        label: "Node.js",
        icon: IconBrandNodejs,
        className: "text-emerald-600 dark:text-emerald-400",
      },
      {
        key: "expressjs",
        label: "Express.js",
        icon: SiExpress,
        className: "text-neutral-700 dark:text-neutral-300",
      },
      {
        key: "mongodb",
        label: "MongoDB",
        icon: IconBrandMongodb,
        className: "text-emerald-600 dark:text-emerald-500",
      },
      {
        key: "awsec2",
        label: "AWS EC2",
        icon: IconBrandAws,
        className: "text-amber-600 dark:text-orange-400",
      },
      {
        key: "supabase",
        label: "Supabase",
        icon: IconBrandSupabase,
        className: "text-emerald-600 dark:text-emerald-400",
      },
      {
        key: "vercel",
        label: "Vercel",
        icon: IconBrandVercel,
        className: "text-foreground",
      },
    ],
  },
];
