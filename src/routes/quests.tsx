import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { Shell } from "@/components/shell";
import { loadQuests } from "@/lib/guild/queries";
import type { Quest } from "@/lib/guild/types";
import { mountQuests } from "@/vue/mount-quests";

export const Route = createFileRoute("/quests")({
  loader: () => loadQuests(),
  head: () => ({ meta: [{ title: "Quests · GuildIn" }] }),
  component: QuestsPage,
});

function QuestsPage() {
  const data = Route.useLoaderData();
  const host = useRef<HTMLDivElement>(null);
  const initial = useRef<Quest[]>(data.quests);

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const app = mountQuests(node, initial.current);
    return () => app.unmount();
  }, []);

  return (
    <Shell viewer={data.viewer}>
      <header className="border-b border-border bg-surface px-3 py-4 lg:rounded-lg lg:border">
        <p className="text-xs font-semibold uppercase tracking-widest text-ether">Visão reativa</p>
        <h1 className="font-display text-2xl">Quadro de quests</h1>
        <p className="mt-1 text-sm text-muted">
          Filtros de área, modalidade e nível consultam os contratos no servidor. A candidatura fica selada.
        </p>
      </header>
      <div ref={host} className="mt-0 min-w-0 lg:mt-3" />
    </Shell>
  );
}
