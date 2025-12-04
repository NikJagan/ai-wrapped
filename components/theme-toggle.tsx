"use client";

import { useState, useEffect, FC, ReactElement } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, Desktop } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

type ThemeMode = "Light" | "Dark" | "System";

interface ThemeButtonProps {
  mode: ThemeMode;
  icon: FC<any>;
  isActive: boolean;
  onClick: () => void;
}

const ThemeButton: FC<ThemeButtonProps> = ({
  mode,
  icon: Icon,
  isActive,
  onClick,
}) => {
  return (
    <button
      type="button"
      className="relative size-6 shrink-0 cursor-pointer rounded-full"
      aria-label={`${mode} theme`}
      onClick={onClick}
    >
      {isActive && (
        <div className="absolute inset-0 rounded-full bg-zinc-200/50 dark:bg-zinc-800/50"></div>
      )}
      <Icon
        className={cn(
          "relative m-auto h-4 w-4",
          isActive
            ? "text-zinc-900 dark:text-zinc-100"
            : "text-zinc-500 dark:text-zinc-400"
        )}
      />
    </button>
  );
};

export const ThemeToggle: FC = (): ReactElement => {
  const { theme, setTheme } = useTheme();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return <div className="h-7"></div>;
  }

  return (
    <div className="flex gap-1 rounded-full p-0.5 ring-1 ring-zinc-200/20 dark:ring-zinc-800/50">
      <ThemeButton
        mode="System"
        icon={Desktop}
        isActive={theme === "system"}
        onClick={() => setTheme("system")}
      />
      <ThemeButton
        mode="Light"
        icon={Sun}
        isActive={theme === "light"}
        onClick={() => setTheme("light")}
      />
      <ThemeButton
        mode="Dark"
        icon={Moon}
        isActive={theme === "dark"}
        onClick={() => setTheme("dark")}
      />
    </div>
  );
};

// For backward compatibility
export { ThemeToggle as ThemeToggleButton };
