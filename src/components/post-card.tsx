import { Crown, Shield, Sparkles, Sword } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Sigil } from "@/components/sigil";
import { Button, fieldClass } from "@/components/ui";
import { relTime } from "@/lib/guild/format";
import type { Post, ReactionKind } from "@/lib/guild/types";

const REACTIONS: Array<{ kind: ReactionKind; label: string; icon: typeof Sword }> = [
  { kind: "honrar", label: "Honrar", icon: Sword },
  { kind: "magia", label: "Magia", icon: Sparkles },
  { kind: "epico", label: "Épico", icon: Crown },
  { kind: "apoiar", label: "Apoiar", icon: Shield },
];

export function PostCard({
  post,
  pending,
  onReact,
  onComment,
}: {
  post: Post;
  pending: boolean;
  onReact: (kind: ReactionKind) => void;
  onComment: (body: string) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    try {
      await onComment(body);
      setDraft("");
      setOpen(false);
    } finally {
      setSending(false);
    }
  }

  return (
    <article className="w-full min-w-0 border-b border-border bg-surface px-3 py-3 lg:rounded-lg lg:border">
      <header className="flex items-start gap-2">
        <Sigil initials={post.hero.sigil} tone={post.hero.tone} size="md" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">
            {post.hero.name} <span className="font-normal tabular-nums text-gold">Nv {post.hero.level}</span>
          </p>
          <p className="truncate text-sm text-muted">{post.hero.title}</p>
        </div>
        <time className="shrink-0 text-xs text-muted" dateTime={post.createdAt}>
          {relTime(post.createdAt)}
        </time>
      </header>
      <p className="mt-3 max-w-full break-words text-sm leading-relaxed">{post.body}</p>
      {post.relic ? (
        <pre className="mt-3 max-w-full overflow-x-auto rounded-lg border border-border bg-bg p-3 font-mono text-xs text-ether">
          {post.relic}
        </pre>
      ) : null}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Reações">
        {REACTIONS.map((item) => {
          const Icon = item.icon;
          const active = post.mine[item.kind];
          return (
            <button
              key={item.kind}
              type="button"
              disabled={pending}
              aria-pressed={active}
              onClick={() => onReact(item.kind)}
              className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border px-2 text-sm ${
                active ? "border-gold bg-gold/15 text-gold" : "border-border bg-bg text-fg"
              }`}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
              <span className="tabular-nums text-ether">{post.reactions[item.kind]}</span>
            </button>
          );
        })}
      </div>
      {post.comments.length > 0 ? (
        <ul className="mt-3 grid gap-2">
          {post.comments.map((comment) => (
            <li key={comment.id} className="min-w-0 rounded-lg bg-bg px-3 py-2">
              <p className="text-sm">
                <span className="font-semibold">{comment.hero.name}</span>{" "}
                <span className="text-xs text-muted">{relTime(comment.createdAt)}</span>
              </p>
              <p className="break-words text-sm text-muted">{comment.body}</p>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-2">
        <Button tone="quiet" className="px-2" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
          Comentar
        </Button>
        {open ? (
          <form onSubmit={submit} className="mt-2 grid gap-2">
            <label className="sr-only" htmlFor={`comentario-${post.id}`}>
              Comentário
            </label>
            <textarea
              id={`comentario-${post.id}`}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={800}
              rows={3}
              placeholder="Deixe um sussurro na crônica"
              className={`${fieldClass} min-h-24 py-2`}
            />
            <Button type="submit" tone="primary" disabled={sending || draft.trim().length === 0}>
              {sending ? "Enviando" : "Publicar comentário"}
            </Button>
          </form>
        ) : null}
      </div>
    </article>
  );
}
