import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  format,
  formatDistanceToNow,
} from "date-fns";
import { es } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getWeekRange(date = new Date()) {
  return {
    from: startOfWeek(date, { weekStartsOn: 1 }),
    to: endOfWeek(date, { weekStartsOn: 1 }),
  };
}

export function getMonthRange(date = new Date()) {
  return {
    from: startOfMonth(date),
    to: endOfMonth(date),
  };
}

export function formatPoints(points: number): string {
  return `${points} pt${points !== 1 ? "s" : ""}`;
}

export function formatDate(date: string | Date): string {
  return format(new Date(date), "d MMM yyyy", { locale: es });
}

export function formatDateTime(date: string | Date): string {
  return format(new Date(date), "d MMM yyyy · HH:mm", { locale: es });
}

export function formatTimeAgo(date: string | Date): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true, locale: es });
}

export function toISODateString(date: Date): string {
  return format(date, "yyyy-MM-dd");
}
