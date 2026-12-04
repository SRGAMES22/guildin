import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { Sigil } from "@/components/sigil";
import { Button } from "@/components/ui";
import { xpPercent } from "@/lib/guild/format";
import type { Chronicle, GuildMate, Quest, Viewer } from "@/lib/guild/types";

export function HeroCard({ viewer }: { viewer: Viewer }) {
  const pct = xpPercent(viewer.xp, viewer.xpNext);
  return (
    <section className="rounded-lg border border-border bg-surface p-4">
      <div className="flex items-center gap-3">
        <Sigil initials={viewer.sigil} tone={viewer.tone} size="lg" />
        <div className="min-w-0">
          <p className="truncate font-display text-lg">{viewer.name}</p>
          <p className="truncate text-sm text-ether">{viewer.className}</p>
          <p className="text-sm tabular-nums text-gold">Nv {viewer.level}</p>
        </div>
      </div>
      <p className="mt-3 text-sm text-muted">{viewer.headline}</p>
      <div className="mt-3">
        <div className="mb-1 flex justify-between text-xs text-muted">
          <span>XP</span>
          <span className="tabular-nums text-ether">
            {viewer.xp}/{viewer.xpNext}
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-bg" role="meter" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-ether" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
        <Stat label="Crônicas" value={viewer.chronicles} />
        <Stat label="Alianças" value={viewer.alliances} />
        <Stat label="Quests" value={viewer.applications} />
      </dl>
      <p className="mt-3 flex items-start gap-1.5 text-xs text-muted">
        <MapPin className="mt-0.5 size-3.5 shrink-0 text-ether" aria-hidden="true" />
        <span className="min-w-0 break-words">{viewer.location}</span>
      </p>
      <p className="mt-2 text-xs text-muted">Aceita: {viewer.openTo}</p>
      <Link to="/perfil" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-ether">
        Abrir pergaminho
      </Link>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-bg px-1 py-2">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

export function RightRail({
  chronicles,
  suggestions,
  spotlight,
  onAlly,
  busyId,
}: {
  chronicles: Chronicle[];
  suggestions: GuildMate[];
  spotlight: Quest | null;
  onAlly: (id: number) => void;
  busyId: number | null;
}) {
  return (
    <div className="grid gap-4">
      <section className="rounded-lg border border-border bg-surface p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="font-display text-base">Crônicas do Reino</h2>
          <Link to="/oraculo" className="text-xs font-semibold text-ether">
            Todas
          </Link>
        </div>
        <ul className="grid gap-3">
          {chronicles.map((item) => (
            <li key={item.id} className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-widest text-ether">{item.kicker}</p>
              <p className="text-sm font-semibold">{item.title}</p>
              <p className="line-clamp-2 text-xs text-muted">{item.body}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-lg border border-border bg-surface p-4">
        <h2 className="mb-3 font-display text-base">Heróis sugeridos</h2>
        <ul className="grid gap-3">
          {suggestions.map((hero) => (
            <li key={hero.id} className="flex min-w-0 items-center gap-2">
              <Sigil initials={hero.sigil} tone={hero.tone} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{hero.name}</p>
                <p className="truncate text-xs text-muted">{hero.title}</p>
              </div>
              <Button
                tone={hero.allied ? "ghost" : "gold"}
                className="shrink-0 px-2"
                disabled={busyId === hero.id}
                onClick={() => onAlly(hero.id)}
              >
                {hero.allied ? "Aliado" : "Aliar"}
              </Button>
            </li>
          ))}
        </ul>
      </section>
      {spotlight ? (
        <section className="rounded-lg border border-border bg-surface p-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold">Contrato em destaque</p>
          <h2 className="mt-1 font-display text-base">{spotlight.title}</h2>
          <p className="text-sm text-ether">{spotlight.guild}</p>
          <p className="mt-2 text-sm text-muted">{spotlight.summary}</p>
          <Link to="/quests" className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-ether">
            Ver quadro de quests
          </Link>
        </section>
      ) : null}
    </div>
  );
}
