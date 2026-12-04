import { getSql } from "@/lib/db";
import type {
  Chronicle,
  Comment,
  FeedBundle,
  GuildMate,
  Hero,
  Post,
  Profile,
  Project,
  Quest,
  QuestFilters,
  ReactionKind,
  Skill,
  Tone,
  Experience,
  Viewer,
  Whisper,
} from "@/lib/guild/types";
import { AREAS, MODALITIES, REACTION_KINDS } from "@/lib/guild/types";

export const VIEWER_ID = 1;

type HeroRow = {
  id: number;
  handle: string;
  name: string;
  title: string;
  class_name: string;
  level: number;
  xp: number;
  xp_next: number;
  location: string;
  headline: string;
  lore: string;
  sigil: string;
  tone: string;
  open_to: string;
  chronicles?: number;
  alliances?: number;
  applications?: number;
  allied?: boolean;
};

function num(value: unknown): number {
  return typeof value === "number" ? value : Number(value);
}

function iso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  return String(value ?? "");
}

function toneOf(value: string): Tone {
  if (value === "ether" || value === "gold" || value === "primary") return value;
  return "primary";
}

function flag(value: unknown): boolean {
  return value === true || value === "t" || value === 1 || value === "true";
}

function mapHero(row: HeroRow): Hero {
  return {
    id: num(row.id),
    handle: row.handle,
    name: row.name,
    title: row.title,
    className: row.class_name,
    level: num(row.level),
    xp: num(row.xp),
    xpNext: num(row.xp_next),
    location: row.location,
    headline: row.headline,
    lore: row.lore,
    sigil: row.sigil,
    tone: toneOf(row.tone),
    openTo: row.open_to,
  };
}

function mapViewer(row: HeroRow): Viewer {
  return {
    ...mapHero(row),
    chronicles: num(row.chronicles ?? 0),
    alliances: num(row.alliances ?? 0),
    applications: num(row.applications ?? 0),
  };
}

const HERO_COLUMNS = `h.id, h.handle, h.name, h.title, h.class_name, h.level, h.xp, h.xp_next,
  h.location, h.headline, h.lore, h.sigil, h.tone, h.open_to`;

export async function getViewer(): Promise<Viewer> {
  const sql = await getSql();
  const rows = await sql.query<HeroRow>(
    `select ${HERO_COLUMNS},
        (select count(*)::int from posts p where p.hero_id = h.id) as chronicles,
        (select count(*)::int from alliances) as alliances,
        (select count(*)::int from applications) as applications
     from heroes h where h.id = $1`,
    [VIEWER_ID],
  );
  const row = rows[0];
  if (!row) throw new Error("Herói da sessão não encontrado.");
  return mapViewer(row);
}

type PostRow = {
  id: number;
  body: string;
  relic: string | null;
  created_at: unknown;
  honrar: number;
  magia: number;
  epico: number;
  apoiar: number;
  hero_id: number;
  name: string;
  handle: string;
  sigil: string;
  tone: string;
  title: string;
  level: number;
};

type CommentRow = {
  id: number;
  post_id: number;
  body: string;
  created_at: unknown;
  hero_id: number;
  name: string;
  sigil: string;
  tone: string;
  title: string;
};

async function loadComments(): Promise<Map<number, Comment[]>> {
  const sql = await getSql();
  const rows = await sql.query<CommentRow>(
    `select c.id, c.post_id, c.body, c.created_at,
            h.id as hero_id, h.name, h.sigil, h.tone, h.title
     from comments c
     join heroes h on h.id = c.hero_id
     order by c.created_at asc`,
  );
  const map = new Map<number, Comment[]>();
  for (const row of rows) {
    const postId = num(row.post_id);
    const list = map.get(postId) ?? [];
    list.push({
      id: num(row.id),
      postId,
      body: row.body,
      createdAt: iso(row.created_at),
      hero: {
        id: num(row.hero_id),
        name: row.name,
        sigil: row.sigil,
        tone: toneOf(row.tone),
        title: row.title,
      },
    });
    map.set(postId, list);
  }
  return map;
}

async function loadMarks(): Promise<Set<string>> {
  const sql = await getSql();
  const rows = await sql.query<{ post_id: number; kind: string }>(
    `select post_id, kind from reaction_marks`,
  );
  return new Set(rows.map((row) => `${num(row.post_id)}:${row.kind}`));
}

function mapPost(row: PostRow, comments: Map<number, Comment[]>, marks: Set<string>): Post {
  const id = num(row.id);
  const mine = {
    honrar: marks.has(`${id}:honrar`),
    magia: marks.has(`${id}:magia`),
    epico: marks.has(`${id}:epico`),
    apoiar: marks.has(`${id}:apoiar`),
  };
  return {
    id,
    body: row.body,
    relic: row.relic,
    createdAt: iso(row.created_at),
    hero: {
      id: num(row.hero_id),
      name: row.name,
      handle: row.handle,
      sigil: row.sigil,
      tone: toneOf(row.tone),
      title: row.title,
      level: num(row.level),
    },
    reactions: {
      honrar: num(row.honrar),
      magia: num(row.magia),
      epico: num(row.epico),
      apoiar: num(row.apoiar),
    },
    mine,
    comments: comments.get(id) ?? [],
  };
}

async function selectPosts(where: string, params: unknown[]): Promise<Post[]> {
  const sql = await getSql();
  const rows = await sql.query<PostRow>(
    `select p.id, p.body, p.relic, p.created_at, p.honrar, p.magia, p.epico, p.apoiar,
            h.id as hero_id, h.name, h.handle, h.sigil, h.tone, h.title, h.level
     from posts p
     join heroes h on h.id = p.hero_id
     ${where}
     order by p.created_at desc
     limit 40`,
    params,
  );
  const [comments, marks] = await Promise.all([loadComments(), loadMarks()]);
  return rows.map((row) => mapPost(row, comments, marks));
}

function likePattern(q: string): string {
  const clean = q.trim().slice(0, 80).replace(/[\\%_]/g, "");
  return `%${clean}%`;
}

export async function getFeedBundle(q = ""): Promise<FeedBundle> {
  const query = q.trim().slice(0, 80);
  const posts = await selectPosts(
    `where ($1 = '' or p.body ilike $2 or h.name ilike $2 or h.title ilike $2)`,
    [query, likePattern(query)],
  );
  const [viewer, mates, chronicles, quests] = await Promise.all([
    getViewer(),
    listMates(),
    listChronicles(),
    getQuests({}),
  ]);
  const suggestions = [...mates.filter((mate) => !mate.allied), ...mates.filter((mate) => mate.allied)].slice(0, 3);
  const spotlight = quests.find((quest) => !quest.applied) ?? quests[0] ?? null;
  return { viewer, posts, suggestions, chronicles: chronicles.slice(0, 3), spotlight };
}

export async function getPost(id: number): Promise<Post | null> {
  const posts = await selectPosts(`where p.id = $1`, [id]);
  return posts[0] ?? null;
}

export async function createPost(body: string): Promise<Post> {
  const sql = await getSql();
  const rows = await sql.query<{ id: number }>(
    `insert into posts (hero_id, body) values ($1, $2) returning id`,
    [VIEWER_ID, body],
  );
  const id = num(rows[0]?.id);
  const post = await getPost(id);
  if (!post) throw new Error("A crônica não ficou registrada.");
  return post;
}

export async function addComment(postId: number, body: string): Promise<Comment> {
  const post = await getPost(postId);
  if (!post) throw new HttpNotFound("Crônica não encontrada.");
  const sql = await getSql();
  const viewer = await getViewer();
  const rows = await sql.query<{ id: number; created_at: unknown }>(
    `insert into comments (post_id, hero_id, body) values ($1, $2, $3) returning id, created_at`,
    [postId, VIEWER_ID, body],
  );
  const row = rows[0];
  if (!row) throw new Error("O comentário não ficou registrado.");
  return {
    id: num(row.id),
    postId,
    body,
    createdAt: iso(row.created_at),
    hero: { id: viewer.id, name: viewer.name, sigil: viewer.sigil, tone: viewer.tone, title: viewer.title },
  };
}

const REACTION_COLUMN: Record<ReactionKind, string> = {
  honrar: "honrar",
  magia: "magia",
  epico: "epico",
  apoiar: "apoiar",
};

export async function toggleReaction(postId: number, kind: ReactionKind): Promise<Post> {
  const existing = await getPost(postId);
  if (!existing) throw new HttpNotFound("Crônica não encontrada.");
  const sql = await getSql();
  const column = REACTION_COLUMN[kind];
  const marks = await sql.query<{ post_id: number }>(
    `select post_id from reaction_marks where post_id = $1 and kind = $2`,
    [postId, kind],
  );
  if (marks.length > 0) {
    await sql.query(`delete from reaction_marks where post_id = $1 and kind = $2`, [postId, kind]);
    await sql.query(`update posts set ${column} = greatest(${column} - 1, 0) where id = $1`, [postId]);
  } else {
    await sql.query(`insert into reaction_marks (post_id, kind) values ($1, $2)`, [postId, kind]);
    await sql.query(`update posts set ${column} = ${column} + 1 where id = $1`, [postId]);
  }
  const post = await getPost(postId);
  if (!post) throw new Error("A reação não ficou registrada.");
  return post;
}

type QuestRow = {
  id: number;
  title: string;
  guild: string;
  area: string;
  level_min: number;
  modality: string;
  reward: string;
  location: string;
  summary: string;
  tags: string;
  applied: unknown;
};

function mapQuest(row: QuestRow): Quest {
  return {
    id: num(row.id),
    title: row.title,
    guild: row.guild,
    area: row.area,
    levelMin: num(row.level_min),
    modality: row.modality,
    reward: row.reward,
    location: row.location,
    summary: row.summary,
    tags: row.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
    applied: flag(row.applied),
  };
}

export async function getQuests(filters: QuestFilters): Promise<Quest[]> {
  const where: string[] = [];
  const params: unknown[] = [];
  if (filters.area && (AREAS as readonly string[]).includes(filters.area)) {
    params.push(filters.area);
    where.push(`q.area = $${params.length}`);
  }
  if (filters.modality && (MODALITIES as readonly string[]).includes(filters.modality)) {
    params.push(filters.modality);
    where.push(`q.modality = $${params.length}`);
  }
  if (filters.level === "1-20") where.push("q.level_min between 1 and 20");
  else if (filters.level === "21-30") where.push("q.level_min between 21 and 30");
  else if (filters.level === "31+") where.push("q.level_min >= 31");
  const clause = where.length ? `where ${where.join(" and ")}` : "";
  const sql = await getSql();
  const rows = await sql.query<QuestRow>(
    `select q.id, q.title, q.guild, q.area, q.level_min, q.modality, q.reward,
            q.location, q.summary, q.tags, (a.id is not null) as applied
     from quests q
     left join applications a on a.quest_id = q.id
     ${clause}
     order by q.level_min asc, q.id asc`,
    params,
  );
  return rows.map(mapQuest);
}

export async function applyToQuest(questId: number, note: string): Promise<Quest> {
  const sql = await getSql();
  const found = await sql.query<{ id: number }>(`select id from quests where id = $1`, [questId]);
  if (!found[0]) throw new HttpNotFound("Contrato não encontrado.");
  const existing = await sql.query<{ id: number }>(
    `select id from applications where quest_id = $1`,
    [questId],
  );
  if (existing[0]) throw new HttpConflict("Candidatura já selada.");
  await sql.query(`insert into applications (quest_id, note) values ($1, $2)`, [questId, note]);
  const quests = await getQuests({});
  const quest = quests.find((item) => item.id === questId);
  if (!quest) throw new Error("A candidatura não ficou registrada.");
  return quest;
}

type SkillRow = {
  id: number;
  name: string;
  branch: string;
  tier: string;
  endorsements: number;
  parent_id: number | null;
  endorsed: unknown;
};

function mapSkill(row: SkillRow): Skill {
  return {
    id: num(row.id),
    name: row.name,
    branch: row.branch,
    tier: row.tier,
    endorsements: num(row.endorsements),
    parentId: row.parent_id == null ? null : num(row.parent_id),
    endorsed: flag(row.endorsed),
  };
}

async function listSkills(): Promise<Skill[]> {
  const sql = await getSql();
  const rows = await sql.query<SkillRow>(
    `select s.id, s.name, s.branch, s.tier, s.endorsements, s.parent_id,
            exists(select 1 from skill_endorsements e where e.skill_id = s.id) as endorsed
     from skills s
     where s.hero_id = $1
     order by s.id asc`,
    [VIEWER_ID],
  );
  return rows.map(mapSkill);
}

export async function getProfile(): Promise<Profile> {
  const sql = await getSql();
  const [hero, skills, experiences, projects] = await Promise.all([
    getViewer(),
    listSkills(),
    sql.query<{ id: number; role: string; guild: string; period: string; summary: string }>(
      `select id, role, guild, period, summary from experiences where hero_id = $1 order by id asc`,
      [VIEWER_ID],
    ),
    sql.query<{ id: number; name: string; blurb: string; stack: string; rarity: string }>(
      `select id, name, blurb, stack, rarity from projects where hero_id = $1 order by id asc`,
      [VIEWER_ID],
    ),
  ]);
  return {
    hero,
    skills,
    experiences: experiences.map((row) => ({
      id: num(row.id),
      role: row.role,
      guild: row.guild,
      period: row.period,
      summary: row.summary,
    })) satisfies Experience[],
    projects: projects.map((row) => ({
      id: num(row.id),
      name: row.name,
      blurb: row.blurb,
      stack: row.stack,
      rarity: row.rarity,
    })) satisfies Project[],
  };
}

export async function updateProfile(headline: string, lore: string): Promise<Viewer> {
  const sql = await getSql();
  await sql.query(`update heroes set headline = $1, lore = $2 where id = $3`, [headline, lore, VIEWER_ID]);
  return getViewer();
}

export async function endorseSkill(skillId: number): Promise<Skill> {
  const sql = await getSql();
  const found = await sql.query<{ id: number }>(
    `select id from skills where id = $1 and hero_id = $2`,
    [skillId, VIEWER_ID],
  );
  if (!found[0]) throw new HttpNotFound("Habilidade não encontrada.");
  const inserted = await sql.query<{ skill_id: number }>(
    `insert into skill_endorsements (skill_id)
     select $1
     where not exists (select 1 from skill_endorsements where skill_id = $1)
     returning skill_id`,
    [skillId],
  );
  if (inserted[0]) {
    await sql.query(`update skills set endorsements = endorsements + 1 where id = $1`, [skillId]);
  }
  const skills = await listSkills();
  const skill = skills.find((item) => item.id === skillId);
  if (!skill) throw new Error("O endosso não ficou registrado.");
  return skill;
}

async function listMates(): Promise<GuildMate[]> {
  const sql = await getSql();
  const heroes = await sql.query<HeroRow & { allied: unknown }>(
    `select ${HERO_COLUMNS},
            exists(select 1 from alliances a where a.hero_id = h.id) as allied
     from heroes h
     where h.id <> $1
     order by h.level desc, h.name asc`,
    [VIEWER_ID],
  );
  const skillRows = await sql.query<{ hero_id: number; name: string; endorsements: number }>(
    `select hero_id, name, endorsements from skills order by endorsements desc, id asc`,
  );
  const byHero = new Map<number, string[]>();
  for (const row of skillRows) {
    const id = num(row.hero_id);
    const list = byHero.get(id) ?? [];
    if (list.length < 3) list.push(row.name);
    byHero.set(id, list);
  }
  return heroes.map((row) => ({
    ...mapHero(row),
    allied: flag(row.allied),
    skills: byHero.get(num(row.id)) ?? [],
  }));
}

export async function getGuild(): Promise<{ viewer: Viewer; heroes: GuildMate[] }> {
  const [viewer, heroes] = await Promise.all([getViewer(), listMates()]);
  return { viewer, heroes };
}

export async function toggleAlliance(heroId: number): Promise<{ heroId: number; allied: boolean }> {
  if (heroId === VIEWER_ID) throw new HttpBad("Você já está na própria guilda.");
  const sql = await getSql();
  const hero = await sql.query<{ id: number }>(`select id from heroes where id = $1`, [heroId]);
  if (!hero[0]) throw new HttpNotFound("Herói não encontrado.");
  const existing = await sql.query<{ hero_id: number }>(
    `select hero_id from alliances where hero_id = $1`,
    [heroId],
  );
  if (existing[0]) {
    await sql.query(`delete from alliances where hero_id = $1`, [heroId]);
    return { heroId, allied: false };
  }
  await sql.query(`insert into alliances (hero_id) values ($1)`, [heroId]);
  return { heroId, allied: true };
}

export async function listChronicles(): Promise<Chronicle[]> {
  const sql = await getSql();
  const rows = await sql.query<{ id: number; kicker: string; title: string; body: string }>(
    `select id, kicker, title, body from chronicles order by id asc`,
  );
  return rows.map((row) => ({ id: num(row.id), kicker: row.kicker, title: row.title, body: row.body }));
}

export async function getOracle(): Promise<{ viewer: Viewer; chronicles: Chronicle[]; signals: Quest[] }> {
  const [viewer, chronicles, quests] = await Promise.all([getViewer(), listChronicles(), getQuests({})]);
  const open = quests.filter((quest) => !quest.applied);
  const signals = (open.length > 0 ? open : quests).slice(0, 3);
  return { viewer, chronicles, signals };
}

export async function getWhispers(): Promise<Whisper[]> {
  const sql = await getSql();
  const rows = await sql.query<{
    id: number;
    body: string;
    created_at: unknown;
    read_at: unknown;
    name: string;
    sigil: string;
    tone: string;
  }>(
    `select w.id, w.body, w.created_at, w.read_at, h.name, h.sigil, h.tone
     from whispers w
     join heroes h on h.id = w.hero_id
     order by w.created_at desc`,
  );
  return rows.map((row) => ({
    id: num(row.id),
    heroName: row.name,
    sigil: row.sigil,
    tone: toneOf(row.tone),
    body: row.body,
    createdAt: iso(row.created_at),
    unread: row.read_at == null,
  }));
}

export async function markWhisper(id: number): Promise<Whisper[]> {
  const sql = await getSql();
  await sql.query(`update whispers set read_at = now() where id = $1 and read_at is null`, [id]);
  return getWhispers();
}

export function isReactionKind(value: string): value is ReactionKind {
  return (REACTION_KINDS as readonly string[]).includes(value);
}

export class HttpBad extends Error {
  status = 400;
}
export class HttpNotFound extends Error {
  status = 404;
}
export class HttpConflict extends Error {
  status = 409;
}
