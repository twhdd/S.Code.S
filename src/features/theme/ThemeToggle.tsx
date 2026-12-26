"use client";

import { Button } from "@/components/ui/Button";
import { THEME_KEY } from "./theme";

function switchTheme() {
  const root = document.documentElement;
  const current =
    root.dataset.theme ?? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const next = current === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch (error) {
    console.warn("The theme will reset next time because this browser blocks storage.", error);
  }
}

export function ThemeToggle() {
  return (
    <Button variant="quiet" onClick={switchTheme}>
      Switch theme
    </Button>
  );
}
