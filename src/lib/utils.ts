import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * 合并 className，保证 Tailwind 样式优先级正确。
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
