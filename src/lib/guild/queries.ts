import { createServerFn } from "@tanstack/react-start";
import { getFeedBundle, getGuild, getOracle, getProfile, getQuests, getViewer } from "@/lib/guild/data.server";

export const loadFeed = createServerFn({ method: "GET" })
  .validator((input: { q?: string } | undefined) => ({
    q: typeof input?.q === "string" ? input.q.slice(0, 80) : "",
  }))
  .handler(async ({ data }) => getFeedBundle(data.q));

export const loadQuests = createServerFn({ method: "GET" }).handler(async () => {
  const [viewer, quests] = await Promise.all([getViewer(), getQuests({})]);
  return { viewer, quests };
});

export const loadGuild = createServerFn({ method: "GET" }).handler(async () => getGuild());

export const loadOracle = createServerFn({ method: "GET" }).handler(async () => getOracle());

export const loadProfile = createServerFn({ method: "GET" }).handler(async () => getProfile());
