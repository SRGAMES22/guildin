import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { loadOracle } from "@/lib/guild/queries";

export const Route = createFileRoute("/oraculo")({
  loader: () => loadOracle(),
  head: () => ({ meta: [{ title: "Oráculo · GuildIn" }] }),
  component: OraclePage,
});

function OraclePage() {
  const data = Route.useLoaderData();
  return (
    <Shell viewer={data.viewer}>
      <header className="border-b border-border bg-surface px-3 py-4 lg:rounded-lg lg:border">
        <p className="text-xs font-semibold uppercase tracking-widest text-ether">Oráculo</p>
        <h1 className="font-display text-2xl">Crônicas do Reino</h1>
        <p className="mt-1 text-sm text-muted">O que as guildas estão movendo antes da próxima lua.</p>
      </header>
      <div className="lg:mt-3 lg:grid lg:gap-3">
        {data.chronicles.map((item) => (
          <article key={item.id} className="border-b border-border bg-surface px-3 py-4 lg:rounded-lg lg:border">
            <p className="text-xs font-semibold uppercase tracking-widest text-ether">{item.kicker}</p>
            <h2 className="mt-1 font-display text-xl">{item.title}</h2>
            <p className="mt-2 break-words text-sm leading-relaxed text-muted">{item.body}</p>
          </article>
        ))}
      </div>
      <section className="mt-0 border-b border-border bg-surface px-3 py-4 lg:mt-3 lg:rounded-lg lg:border">
        <h2 className="font-display text-lg">Sinais de contrato</h2>
        <ul className="mt-3 grid gap-3">
          {data.signals.map((quest) => (
            <li key={quest.id} className="min-w-0">
              <p className="text-sm text-ether">{quest.guild}</p>
              <p className="font-semibold">{quest.title}</p>
              <p className="text-sm text-gold">{quest.reward}</p>
            </li>
          ))}
        </ul>
        <Link to="/quests" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-ether">
          Abrir quadro de quests
        </Link>
      </section>
    </Shell>
  );
}
