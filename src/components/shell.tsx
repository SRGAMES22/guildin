import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Eye, Flame, MessageCircle, ScrollText, Search, UserRound, Users, X } from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { HeroCard } from "@/components/rails";
import { Sigil } from "@/components/sigil";
import { fieldClass } from "@/components/ui";
import { relTime } from "@/lib/guild/format";
import { api } from "@/lib/guild/http";
import type { Viewer, Whisper } from "@/lib/guild/types";

const NAV = [
  { to: "/", label: "Taverna", icon: Flame },
  { to: "/guilda", label: "Guilda", icon: Users },
  { to: "/quests", label: "Quests", icon: ScrollText },
  { to: "/oraculo", label: "Oráculo", icon: Eye },
  { to: "/perfil", label: "Perfil", icon: UserRound },
] as const;

export function Shell({
  viewer,
  query = "",
  left = true,
  right,
  children,
}: {
  viewer: Viewer;
  query?: string;
  left?: boolean;
  right?: ReactNode;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const path = useRouterState({ select: (state) => state.location.pathname });
  const [draft, setDraft] = useState(query);
  const [whispers, setWhispers] = useState<Whisper[]>([]);
  const [unread, setUnread] = useState(0);
  const [mailOpen, setMailOpen] = useState(false);

  useEffect(() => {
    setDraft(query);
  }, [query]);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      if (draft.trim() !== query) {
        void navigate({ to: "/", search: { q: draft.trim() } });
      }
    }, 350);
    return () => window.clearTimeout(handle);
  }, [draft, navigate, query]);

  useEffect(() => {
    let alive = true;
    void api<{ whispers: Whisper[]; unread: number }>("/api/whispers")
      .then((data) => {
        if (!alive) return;
        setWhispers(data.whispers);
        setUnread(data.unread);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [path]);

  function onSearch(event: FormEvent) {
    event.preventDefault();
    void navigate({ to: "/", search: { q: draft.trim() } });
  }

  async function openMail() {
    setMailOpen(true);
    const unreadOnes = whispers.filter((item) => item.unread);
    if (unreadOnes.length === 0) return;
    try {
      let latest = whispers;
      let count = unread;
      for (const item of unreadOnes) {
        const data = await api<{ whispers: Whisper[]; unread: number }>(`/api/whispers/${item.id}/read`, {
          method: "POST",
        });
        latest = data.whispers;
        count = data.unread;
      }
      setWhispers(latest);
      setUnread(count);
    } catch {
      /* o painel continua legível mesmo se a marca de lido falhar */
    }
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-bg text-fg">
      <header className="sticky top-0 z-30 border-b border-border bg-bg/95 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-1.5 px-3 lg:h-16 lg:gap-2">
          <Link
            to="/"
            search={{ q: "" }}
            aria-label="GuildIn"
            className="inline-flex size-11 shrink-0 items-center justify-center lg:w-auto lg:justify-start lg:gap-2"
          >
            <Sigil initials="GI" tone="gold" size="sm" />
            <span className="hidden truncate font-display text-lg tracking-wide lg:inline">GuildIn</span>
          </Link>
          <form onSubmit={onSearch} className="relative min-w-0 flex-1">
            <label className="sr-only" htmlFor="busca-guilda">
              Buscar crônicas
            </label>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              id="busca-guilda"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Buscar na taverna"
              className={`${fieldClass} pl-9`}
              enterKeyHint="search"
            />
          </form>
          <nav className="ml-1 hidden items-center gap-1 lg:flex" aria-label="Principal">
            {NAV.map((item) => {
              const active = path === item.to;
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-11 min-w-11 flex-col items-center justify-center px-2 text-xs ${active ? "text-ether" : "text-muted"}`}
                >
                  <Icon className="size-5" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <Link
            to="/perfil"
            aria-label={`Perfil de ${viewer.name}`}
            className="inline-flex size-11 shrink-0 items-center justify-center"
          >
            <Sigil initials={viewer.sigil} tone={viewer.tone} size="sm" />
          </Link>
          <button
            type="button"
            className="relative inline-flex size-11 items-center justify-center text-fg"
            aria-label={unread > 0 ? `Sussurros, ${unread} sem ler` : "Sussurros"}
            onClick={() => (mailOpen ? setMailOpen(false) : void openMail())}
          >
            <MessageCircle className="size-5" />
            {unread > 0 ? (
              <span className="absolute right-1 top-1 grid min-w-4 place-items-center rounded-full bg-gold px-1 text-xs font-bold tabular-nums text-bg">
                {unread}
              </span>
            ) : null}
          </button>
        </div>
      </header>

      <div
        className={`mx-auto grid w-full min-w-0 max-w-6xl lg:gap-6 lg:px-4 lg:py-6 ${
          right ? "lg:grid-cols-12" : "lg:grid-cols-12"
        }`}
      >
        {left ? (
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-20">
              <HeroCard viewer={viewer} />
            </div>
          </aside>
        ) : null}
        <main id="conteudo" className={`min-w-0 pb-24 lg:pb-0 ${right ? "lg:col-span-6" : "lg:col-span-9"}`}>
          {children}
        </main>
        {right ? <aside className="hidden lg:col-span-3 lg:block">{right}</aside> : null}
      </div>

      <nav className="dock fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface lg:hidden" aria-label="Atalhos">
        <ul className="flex">
          {NAV.map((item) => {
            const active = path === item.to;
            const Icon = item.icon;
            return (
              <li key={item.to} className="min-w-0 flex-1">
                <Link
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 w-full flex-col items-center justify-center gap-0.5 px-0.5 text-xs ${active ? "text-ether" : "text-muted"}`}
                >
                  <Icon className="size-5 shrink-0" aria-hidden="true" />
                  <span className="max-w-full truncate">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {mailOpen ? (
        <div className="fixed inset-0 z-50 bg-bg/70" onClick={() => setMailOpen(false)}>
          <div
            role="dialog"
            aria-label="Sussurros"
            className="mail-sheet absolute inset-x-0 bottom-0 overflow-y-auto rounded-t-lg border border-border bg-surface p-3 lg:inset-auto lg:right-4 lg:top-16 lg:rounded-lg"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="font-display text-lg">Sussurros</h2>
              <button type="button" className="inline-flex size-11 items-center justify-center" aria-label="Fechar" onClick={() => setMailOpen(false)}>
                <X className="size-5" />
              </button>
            </div>
            <ul className="grid gap-2">
              {whispers.map((item) => (
                <li key={item.id} className="rounded-lg border border-border bg-bg p-3">
                  <div className="flex items-center gap-2">
                    <Sigil initials={item.sigil} tone={item.tone} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{item.heroName}</p>
                      <p className="text-xs text-muted">{relTime(item.createdAt)}</p>
                    </div>
                  </div>
                  <p className="mt-2 break-words text-sm">{item.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
