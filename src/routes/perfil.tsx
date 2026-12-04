import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Shell } from "@/components/shell";
import { Sigil } from "@/components/sigil";
import { Button, fieldClass } from "@/components/ui";
import { xpPercent } from "@/lib/guild/format";
import { api } from "@/lib/guild/http";
import { loadProfile } from "@/lib/guild/queries";
import type { Skill, Viewer } from "@/lib/guild/types";
import { mountSkills } from "@/vue/mount-skills";

export const Route = createFileRoute("/perfil")({
  loader: () => loadProfile(),
  head: () => ({ meta: [{ title: "Perfil · GuildIn" }] }),
  component: ProfilePage,
});

function rarityClass(rarity: string): string {
  if (rarity === "Lendário") return "text-gold";
  if (rarity === "Épico") return "text-primary";
  if (rarity === "Raro") return "text-ether";
  return "text-muted";
}

function ProfilePage() {
  const data = Route.useLoaderData();
  const router = useRouter();
  const [hero, setHero] = useState(data.hero);
  const [editing, setEditing] = useState(false);
  const [headline, setHeadline] = useState(data.hero.headline);
  const [lore, setLore] = useState(data.hero.lore);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const skills = useRef<Skill[]>(data.skills);

  useEffect(() => {
    setHero(data.hero);
    setHeadline(data.hero.headline);
    setLore(data.hero.lore);
  }, [data.hero]);

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const app = mountSkills(node, skills.current);
    return () => app.unmount();
  }, []);

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNote("");
    try {
      const result = await api<{ hero: Viewer }>("/api/profile", {
        method: "PATCH",
        body: JSON.stringify({ headline, lore }),
      });
      setHero(result.hero);
      setEditing(false);
      setNote("Pergaminho atualizado.");
      await router.invalidate();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível atualizar o pergaminho.");
    } finally {
      setSaving(false);
    }
  }

  const pct = xpPercent(hero.xp, hero.xpNext);

  return (
    <Shell viewer={hero}>
      <header className="border-b border-border bg-surface px-3 py-4 lg:rounded-lg lg:border">
        <div className="flex items-center gap-3">
          <Sigil initials={hero.sigil} tone={hero.tone} size="lg" />
          <div className="min-w-0">
            <h1 className="truncate font-display text-2xl">{hero.name}</h1>
            <p className="truncate text-sm text-ether">{hero.className}</p>
            <p className="text-sm tabular-nums text-gold">Nv {hero.level}</p>
          </div>
        </div>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-bg" role="meter" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-ether" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-1 text-xs tabular-nums text-muted">
          {hero.xp}/{hero.xpNext} XP · {hero.location}
        </p>
        {editing ? (
          <form onSubmit={save} className="mt-4 grid gap-2">
            <label className="grid gap-1 text-sm" htmlFor="headline">
              Título
              <input id="headline" value={headline} onChange={(event) => setHeadline(event.target.value)} maxLength={160} className={fieldClass} />
            </label>
            <label className="grid gap-1 text-sm" htmlFor="lore">
              Lore
              <textarea id="lore" value={lore} onChange={(event) => setLore(event.target.value)} maxLength={2000} rows={5} className={`${fieldClass} min-h-32 py-2`} />
            </label>
            {error ? <p className="text-sm text-gold">{error}</p> : null}
            <div className="grid gap-2 sm:grid-cols-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Selando" : "Salvar pergaminho"}
              </Button>
              <Button
                tone="ghost"
                onClick={() => {
                  setEditing(false);
                  setHeadline(hero.headline);
                  setLore(hero.lore);
                  setError("");
                }}
              >
                Cancelar
              </Button>
            </div>
          </form>
        ) : (
          <div className="mt-4">
            <p className="text-sm font-semibold">{hero.headline}</p>
            <p className="mt-2 break-words text-sm leading-relaxed text-muted">{hero.lore}</p>
            <p className="mt-2 text-xs text-muted">Aceita: {hero.openTo}</p>
            {note ? <p className="mt-2 text-sm text-ether">{note}</p> : null}
            <Button className="mt-3" tone="ghost" onClick={() => setEditing(true)}>
              Reescrever lore
            </Button>
          </div>
        )}
      </header>

      <section className="border-b border-border bg-surface px-3 py-4 lg:mt-3 lg:rounded-lg lg:border">
        <p className="text-xs font-semibold uppercase tracking-widest text-ether">Visão reativa</p>
        <h2 className="font-display text-xl">Árvore de habilidades</h2>
        <p className="mt-1 text-sm text-muted">Toque um nó e registre o endosso. O +1 fica no grimório.</p>
        <div ref={host} className="mt-2 min-w-0" />
      </section>

      <section className="border-b border-border bg-surface px-3 py-4 lg:mt-3 lg:rounded-lg lg:border">
        <h2 className="font-display text-xl">Projetos em destaque</h2>
        <ul className="mt-3 grid gap-3">
          {data.projects.map((project) => (
            <li key={project.id} className="min-w-0 rounded-lg border border-border bg-bg p-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold">{project.name}</h3>
                <span className={`shrink-0 text-xs font-semibold ${rarityClass(project.rarity)}`}>{project.rarity}</span>
              </div>
              <p className="mt-1 break-words text-sm text-muted">{project.blurb}</p>
              <p className="mt-2 text-xs text-ether">{project.stack}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-b border-border bg-surface px-3 py-4 lg:mt-3 lg:rounded-lg lg:border">
        <h2 className="font-display text-xl">Experiência</h2>
        <ol className="mt-3 grid gap-4">
          {data.experiences.map((item) => (
            <li key={item.id} className="min-w-0 border-l-2 border-gold pl-3">
              <p className="font-semibold">{item.role}</p>
              <p className="text-sm text-ether">{item.guild}</p>
              <p className="text-xs text-muted">{item.period}</p>
              <p className="mt-1 break-words text-sm text-muted">{item.summary}</p>
            </li>
          ))}
        </ol>
      </section>
    </Shell>
  );
}
