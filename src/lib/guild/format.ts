import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale/pt-BR";

export function relTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return formatDistanceToNow(date, { addSuffix: true, locale: ptBR });
}

export function xpPercent(xp: number, xpNext: number): number {
  if (xpNext <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((xp / xpNext) * 100)));
}
