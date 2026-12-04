export const AREAS = [
  "Gameplay",
  "Narrativa",
  "Arte",
  "Áudio",
  "Live-Ops",
  "Comunidade",
  "QA",
  "Backend",
] as const;

export const MODALITIES = ["Remoto", "Híbrido", "Presencial"] as const;

export const REACTION_KINDS = ["honrar", "magia", "epico", "apoiar"] as const;

export type Area = (typeof AREAS)[number];
export type Modality = (typeof MODALITIES)[number];
export type ReactionKind = (typeof REACTION_KINDS)[number];
export type Tone = "primary" | "ether" | "gold";

export type Hero = {
  id: number;
  handle: string;
  name: string;
  title: string;
  className: string;
  level: number;
  xp: number;
  xpNext: number;
  location: string;
  headline: string;
  lore: string;
  sigil: string;
  tone: Tone;
  openTo: string;
};

export type Viewer = Hero & {
  chronicles: number;
  alliances: number;
  applications: number;
};

export type Comment = {
  id: number;
  postId: number;
  body: string;
  createdAt: string;
  hero: Pick<Hero, "id" | "name" | "sigil" | "tone" | "title">;
};

export type Post = {
  id: number;
  body: string;
  relic: string | null;
  createdAt: string;
  hero: Pick<Hero, "id" | "name" | "handle" | "sigil" | "tone" | "title" | "level">;
  reactions: Record<ReactionKind, number>;
  mine: Record<ReactionKind, boolean>;
  comments: Comment[];
};

export type Quest = {
  id: number;
  title: string;
  guild: string;
  area: string;
  levelMin: number;
  modality: string;
  reward: string;
  location: string;
  summary: string;
  tags: string[];
  applied: boolean;
};

export type Skill = {
  id: number;
  name: string;
  branch: string;
  tier: string;
  endorsements: number;
  parentId: number | null;
  endorsed: boolean;
};

export type Experience = {
  id: number;
  role: string;
  guild: string;
  period: string;
  summary: string;
};

export type Project = {
  id: number;
  name: string;
  blurb: string;
  stack: string;
  rarity: string;
};

export type Profile = {
  hero: Viewer;
  skills: Skill[];
  experiences: Experience[];
  projects: Project[];
};

export type Chronicle = {
  id: number;
  kicker: string;
  title: string;
  body: string;
};

export type Whisper = {
  id: number;
  heroName: string;
  sigil: string;
  tone: Tone;
  body: string;
  createdAt: string;
  unread: boolean;
};

export type GuildMate = Hero & {
  allied: boolean;
  skills: string[];
};

export type FeedBundle = {
  viewer: Viewer;
  posts: Post[];
  suggestions: GuildMate[];
  chronicles: Chronicle[];
  spotlight: Quest | null;
};

export type QuestFilters = {
  area?: string;
  modality?: string;
  level?: string;
};
