import { z } from "zod";
import {
  addComment,
  applyToQuest,
  createPost,
  endorseSkill,
  getFeedBundle,
  getGuild,
  getOracle,
  getProfile,
  getQuests,
  getWhispers,
  HttpBad,
  HttpConflict,
  HttpNotFound,
  isReactionKind,
  markWhisper,
  toggleAlliance,
  toggleReaction,
  updateProfile,
} from "@/lib/guild/data.server";

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

function apiPath(pathname: string): string {
  const cut = pathname.indexOf("/api");
  let rest = cut >= 0 ? pathname.slice(cut + 4) : pathname;
  if (rest.length > 1 && rest.endsWith("/")) rest = rest.slice(0, -1);
  return rest || "/";
}

async function readJson(request: Request): Promise<unknown> {
  const text = await request.text();
  if (text.length > 8000) {
    throw new HttpBad("Mensagem longa demais.");
  }
  if (!text.trim()) return {};
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new HttpBad("JSON inválido.");
  }
}

const postBody = z.object({ body: z.string().trim().min(1, "vazio").max(2000) });
const commentBody = z.object({ body: z.string().trim().min(1).max(800) });
const noteBody = z.object({ note: z.string().trim().max(500).optional() });
const profileBody = z.object({
  headline: z.string().trim().min(4).max(160),
  lore: z.string().trim().min(10).max(2000),
});
const allianceBody = z.object({ heroId: z.number().int().positive() });

function idFrom(match: RegExpMatchArray | null): number | null {
  if (!match) return null;
  const id = Number(match[1]);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function handleGuildRequest(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url);
    const path = apiPath(url.pathname);
    const method = request.method.toUpperCase();

    if (method === "GET" && path === "/posts") {
      return json(await getFeedBundle(url.searchParams.get("q") ?? ""));
    }

    if (method === "POST" && path === "/posts") {
      const parsed = postBody.safeParse(await readJson(request));
      if (!parsed.success) return json({ error: "Escreva uma crônica de até 2000 caracteres." }, 400);
      const post = await createPost(parsed.data.body);
      return json({ post }, 201);
    }

    const commentMatch = path.match(/^\/posts\/(\d+)\/comments$/);
    if (method === "POST" && commentMatch) {
      const id = idFrom(commentMatch);
      if (!id) return json({ error: "Crônica não encontrada." }, 404);
      const parsed = commentBody.safeParse(await readJson(request));
      if (!parsed.success) return json({ error: "O comentário precisa ter texto." }, 400);
      const comment = await addComment(id, parsed.data.body);
      return json({ comment }, 201);
    }

    const reactionMatch = path.match(/^\/posts\/(\d+)\/reactions$/);
    if (method === "POST" && reactionMatch) {
      const id = idFrom(reactionMatch);
      if (!id) return json({ error: "Crônica não encontrada." }, 404);
      const body = await readJson(request);
      const kind = z.object({ kind: z.string() }).safeParse(body);
      if (!kind.success || !isReactionKind(kind.data.kind)) {
        return json({ error: "Reação desconhecida." }, 400);
      }
      const post = await toggleReaction(id, kind.data.kind);
      return json({ post });
    }

    if (method === "GET" && path === "/quests") {
      const quests = await getQuests({
        area: url.searchParams.get("area") ?? "",
        modality: url.searchParams.get("modality") ?? "",
        level: url.searchParams.get("level") ?? "",
      });
      return json({ quests });
    }

    const applyMatch = path.match(/^\/quests\/(\d+)\/apply$/);
    if (method === "POST" && applyMatch) {
      const id = idFrom(applyMatch);
      if (!id) return json({ error: "Contrato não encontrado." }, 404);
      const parsed = noteBody.safeParse(await readJson(request));
      if (!parsed.success) return json({ error: "A nota da candidatura passou do limite." }, 400);
      const quest = await applyToQuest(id, parsed.data.note ?? "");
      return json({ quest }, 201);
    }

    if (method === "GET" && path === "/profile") return json(await getProfile());

    if (method === "PATCH" && path === "/profile") {
      const parsed = profileBody.safeParse(await readJson(request));
      if (!parsed.success) return json({ error: "Revise o título e a lore antes de selar." }, 400);
      const hero = await updateProfile(parsed.data.headline, parsed.data.lore);
      return json({ hero });
    }

    const endorseMatch = path.match(/^\/skills\/(\d+)\/endorse$/);
    if (method === "POST" && endorseMatch) {
      const id = idFrom(endorseMatch);
      if (!id) return json({ error: "Habilidade não encontrada." }, 404);
      const skill = await endorseSkill(id);
      return json({ skill });
    }

    if (method === "GET" && path === "/guild") return json(await getGuild());

    if (method === "POST" && path === "/alliances") {
      const parsed = allianceBody.safeParse(await readJson(request));
      if (!parsed.success) return json({ error: "Herói inválido." }, 400);
      return json(await toggleAlliance(parsed.data.heroId));
    }

    if (method === "GET" && path === "/oracle") return json(await getOracle());

    if (method === "GET" && path === "/whispers") {
      const whispers = await getWhispers();
      return json({ whispers, unread: whispers.filter((item) => item.unread).length });
    }

    const readMatch = path.match(/^\/whispers\/(\d+)\/read$/);
    if (method === "POST" && readMatch) {
      const id = idFrom(readMatch);
      if (!id) return json({ error: "Sussurro não encontrado." }, 404);
      const whispers = await markWhisper(id);
      return json({ whispers, unread: whispers.filter((item) => item.unread).length });
    }

    return json({ error: "Rota desconhecida." }, 404);
  } catch (error) {
    if (error instanceof HttpBad || error instanceof HttpNotFound || error instanceof HttpConflict) {
      return json({ error: error.message }, error.status);
    }
    console.error("[guildin]", error);
    return json({ error: "A taverna falhou por um instante." }, 500);
  }
}
