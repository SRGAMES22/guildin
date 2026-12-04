import { createFileRoute, useRouter } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { Shell } from "@/components/shell";
import { Sigil } from "@/components/sigil";
import { Button } from "@/components/ui";
import { api } from "@/lib/guild/http";
import { loadGuild } from "@/lib/guild/queries";
import type { GuildMate } from "@/lib/guild/types";

export const Route = createFileRoute("/guilda")({
  loader: () => loadGuild(),
  head: () => ({ meta: [{ title: "Guilda · GuildIn" }] }),
  component: GuildPage,
});

function GuildPage() {
  const data = Route.useLoaderData();
  const router = useRouter();
  const [heroes, setHeroes] = useState(data.heroes);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setHeroes(data.heroes);
  }, [data]);

  async function ally(hero: GuildMate) {
    setBusyId(hero.id);
    setError("");
    try {
      const result = await api<{ allied: boolean }>("/api/alliances", {
        method: "POST",
        body: JSON.stringify({ heroId: hero.id }),
      });
      setHeroes((list) => list.map((item) => (item.id === hero.id ? { ...item, allied: result.allied } : item)));
      await router.invalidate();
    } catch (err) {
      setError(err instanceof Error ? err.message : "A aliança não foi selada.");
    } finally {
      setBusyId(null);
    }
  }

  const allied = heroes.filter((hero) => hero.allied).length;

  return (
    <Shell viewer={data.viewer}>
      <header className="border-b border-border bg-surface px-3 py-4 lg:rounded-lg lg:border">
        <p className="text-xs font-semibold uppercase tracking-widest text-ether">Guilda</p>
        <h1 className="font-display text-2xl">Heróis do reino</h1>
        <p className="mt-1 text-sm text-muted">
          {allied} alianças seladas. O laço fica gravado para a próxima visita.
        </p>
        {error ? <p className="mt-2 text-sm text-gold">{error}</p> : null}
      </header>
      <ul className="lg:mt-3 lg:grid lg:gap-3">
        {heroes.map((hero) => (
          <li key={hero.id} className="flex min-w-0 items-center gap-2 border-b border-border bg-surface px-3 py-3 lg:rounded-lg lg:border">
            <Sigil initials={hero.sigil} tone={hero.tone} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">
                {hero.name} <span className="font-normal tabular-nums text-gold">Nv {hero.level}</span>
              </p>
              <p className="truncate text-sm text-ether">{hero.className}</p>
              <p className="truncate text-sm text-muted">{hero.title}</p>
              <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{hero.location}</span>
              </p>
            </div>
            <Button
              tone={hero.allied ? "ghost" : "gold"}
              className="shrink-0"
              disabled={busyId === hero.id}
              onClick={() => void ally(hero)}
            >
              {hero.allied ? "Aliado" : "Aliar"}
            </Button>
          </li>
        ))}
      </ul>
    </Shell>
  );
}
