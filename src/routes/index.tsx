import { createFileRoute, stripSearchParams, useRouter } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { PostCard } from "@/components/post-card";
import { RightRail } from "@/components/rails";
import { Shell } from "@/components/shell";
import { Sigil } from "@/components/sigil";
import { Button, fieldClass } from "@/components/ui";
import { api } from "@/lib/guild/http";
import { loadFeed } from "@/lib/guild/queries";
import type { Comment, Post, ReactionKind } from "@/lib/guild/types";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q.slice(0, 80) : "",
  }),
  search: {
    middlewares: [stripSearchParams({ q: "" })],
  },
  loaderDeps: ({ search }) => ({ q: search.q }),
  loader: ({ deps }) => loadFeed({ data: { q: deps.q } }),
  head: () => ({ meta: [{ title: "Taverna · GuildIn" }] }),
  component: TavernaPage,
});

function TavernaPage() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const router = useRouter();
  const [posts, setPosts] = useState(data.posts);
  const [suggestions, setSuggestions] = useState(data.suggestions);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [allyId, setAllyId] = useState<number | null>(null);

  useEffect(() => {
    setPosts(data.posts);
    setSuggestions(data.suggestions);
  }, [data]);

  async function publish(event: FormEvent) {
    event.preventDefault();
    const body = draft.trim();
    if (!body || publishing) return;
    setPublishing(true);
    setError("");
    try {
      const result = await api<{ post: Post }>("/api/posts", {
        method: "POST",
        body: JSON.stringify({ body }),
      });
      setPosts((list) => [result.post, ...list.filter((item) => item.id !== result.post.id)]);
      setDraft("");
      await router.invalidate();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível publicar.");
    } finally {
      setPublishing(false);
    }
  }

  async function react(postId: number, kind: ReactionKind) {
    setPendingId(postId);
    setError("");
    try {
      const result = await api<{ post: Post }>(`/api/posts/${postId}/reactions`, {
        method: "POST",
        body: JSON.stringify({ kind }),
      });
      setPosts((list) => list.map((item) => (item.id === postId ? result.post : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "A reação não ficou registrada.");
    } finally {
      setPendingId(null);
    }
  }

  async function comment(postId: number, body: string) {
    setError("");
    const result = await api<{ comment: Comment }>(`/api/posts/${postId}/comments`, {
      method: "POST",
      body: JSON.stringify({ body }),
    });
    setPosts((list) =>
      list.map((item) => (item.id === postId ? { ...item, comments: [...item.comments, result.comment] } : item)),
    );
  }

  async function ally(heroId: number) {
    setAllyId(heroId);
    try {
      const result = await api<{ heroId: number; allied: boolean }>("/api/alliances", {
        method: "POST",
        body: JSON.stringify({ heroId }),
      });
      setSuggestions((list) => list.map((hero) => (hero.id === heroId ? { ...hero, allied: result.allied } : hero)));
      await router.invalidate();
    } catch (err) {
      setError(err instanceof Error ? err.message : "A aliança não foi selada.");
    } finally {
      setAllyId(null);
    }
  }

  return (
    <Shell
      viewer={data.viewer}
      query={search.q}
      right={
        <RightRail
          chronicles={data.chronicles}
          suggestions={suggestions}
          spotlight={data.spotlight}
          onAlly={(id) => void ally(id)}
          busyId={allyId}
        />
      }
    >
      <form onSubmit={publish} className="w-full border-b border-border bg-surface px-3 py-3 lg:rounded-lg lg:border">
        <div className="mb-2 flex items-center gap-2">
          <Sigil initials={data.viewer.sigil} tone={data.viewer.tone} size="sm" />
          <p className="min-w-0 truncate text-sm text-muted">Crônica de {data.viewer.name}</p>
        </div>
        <label className="sr-only" htmlFor="nova-cronica">
          Nova crônica
        </label>
        <textarea
          id="nova-cronica"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          maxLength={2000}
          rows={3}
          placeholder="Compartilhe uma crônica com a taverna"
          className={`${fieldClass} min-h-24 py-2`}
        />
        <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          {error ? <p className="text-sm text-gold">{error}</p> : <span />}
          <Button type="submit" disabled={publishing || draft.trim().length === 0}>
            {publishing ? "Publicando" : "Publicar"}
          </Button>
        </div>
      </form>
      {search.q ? (
        <p className="px-3 py-2 text-sm text-muted lg:px-1">
          {posts.length} crônicas para “{search.q}”
        </p>
      ) : null}
      {posts.length === 0 ? (
        <p className="border-b border-border bg-surface px-3 py-8 text-sm text-muted lg:mt-3 lg:rounded-lg lg:border">
          Nenhuma crônica com esse sinal. Limpe a busca no topo.
        </p>
      ) : (
        <div className="lg:mt-3 lg:grid lg:gap-3">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              pending={pendingId === post.id}
              onReact={(kind) => void react(post.id, kind)}
              onComment={async (body) => {
                try {
                  await comment(post.id, body);
                } catch (err) {
                  setError(err instanceof Error ? err.message : "O comentário não foi publicado.");
                  throw err;
                }
              }}
            />
          ))}
        </div>
      )}
    </Shell>
  );
}
