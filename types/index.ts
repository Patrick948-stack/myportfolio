export type ProjectTrack = "mechanical" | "software" | "both";

/** The translated text of an item. A field left out or blank shows its English. */
export type French<T, Field extends keyof T> = Partial<Pick<T, Field>>;

export interface ProjectImage {
  src: string;
  alt: string;
  caption: string;
  fr?: French<ProjectImage, "alt" | "caption">;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  image?: string;
  href: string;
  demoHref?: string;
  track?: ProjectTrack;
  tags?: string[];
  // The rest is for the card and dossier. The admin saves a blank field as "",
  // so read these through lib/projects.ts, which treats blank as missing.
  years?: string;
  org?: string;
  role?: string;
  status?: string;
  stack?: string[];
  problem?: string;
  approach?: string;
  result?: string;
  gallery?: ProjectImage[];
  fr?: French<Project, "title" | "description" | "years" | "org" | "role" | "status" | "stack" | "problem" | "approach" | "result">;
}

export interface SkillCategory {
  category: string;
  iconKey: string;
  items: string[];
  track?: ProjectTrack;
  fr?: French<SkillCategory, "category" | "items">;
}

export interface Experience {
  period: string;
  role: string;
  org: string;
  description: string;
  category?: string;
  link?: string;
  track?: ProjectTrack;
  fr?: French<Experience, "period" | "role" | "org" | "description" | "category">;
}

export interface Education {
  year: string;
  institution: string;
  location: string;
  degree: string;
  fr?: French<Education, "year" | "institution" | "location" | "degree">;
}

export interface PostFrontmatter {
  title: string;
  date: string;
  excerpt: string;
  tags?: string[];
  coverImage?: string;
  published?: boolean;
}

export interface PostMeta extends PostFrontmatter {
  slug: string;
  readingTime: string;
}

export interface Post extends PostMeta {
  content: string;
}

export type ArticleStatus = "draft" | "published";

interface ArticleBase {
  id: string;
  title: string;
  excerpt: string;
  coverImage?: string;
  tags: string[];
  status: ArticleStatus;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export interface NativeArticle extends ArticleBase {
  type: "native";
  slug: string;
  contentHtml: string;
}

export interface LinkArticle extends ArticleBase {
  type: "link";
  externalUrl: string;
}

export type Article = NativeArticle | LinkArticle;

export type ArticleInput =
  | (Omit<NativeArticle, "id" | "createdAt" | "updatedAt" | "publishedAt" | "status" | "slug"> & {
      status?: ArticleStatus;
    })
  | (Omit<LinkArticle, "id" | "createdAt" | "updatedAt" | "publishedAt" | "status"> & {
      status?: ArticleStatus;
    });

// A unified shape the public "Personal Writing" list renders, whether the
// item came from a legacy static MDX file or the new DB-backed articles table.
export type WritingItem =
  | { source: "legacy"; post: PostMeta }
  | { source: "db"; article: Article };

// --- Site content (Hero/About/Services/Portfolio/Contact) ---
// One JSONB row per section in the `site_content` table — see lib/site-content.ts.

export interface HeroContent {
  titles: string[];
  headline: string;
  subtitle: string;
  backgroundImage?: string;
  fr?: French<HeroContent, "titles" | "headline" | "subtitle">;
}

export interface AboutContent {
  photo?: string;
  bio: string[];
  bioMechanical?: string[];
  bioSoftware?: string[];
  skills: SkillCategory[];
  experiences: Experience[];
  educations: Education[];
  fr?: French<AboutContent, "bio" | "bioMechanical" | "bioSoftware">;
}

export interface ServiceItem {
  iconKey: string;
  title: string;
  description: string;
  extra?: string;
  stack?: string[];
  ctaLabel: string;
  ctaHref: string;
  track?: ProjectTrack;
  fr?: French<ServiceItem, "title" | "description" | "extra" | "stack" | "ctaLabel">;
}

export interface ServicesContent {
  items: ServiceItem[];
}

export interface PortfolioContent {
  items: Project[];
}

export interface SocialLink {
  label: string;
  href: string;
}

export interface ContactContent {
  email: string;
  phone: string;
  social: SocialLink[];
}

export interface WritingSectionContent {
  title: string;
  subtitle: string;
  fr?: French<WritingSectionContent, "title" | "subtitle">;
}

export interface ComingNextTodo {
  id: string;
  text: string;
  done: boolean;
  fr?: French<ComingNextTodo, "text">;
}

export interface ComingNextProject {
  id: string;
  name: string;
  image?: string;
  needBehind: string;
  description: string;
  techStack: string[];
  todos: ComingNextTodo[];
  fr?: French<ComingNextProject, "name" | "needBehind" | "description" | "techStack">;
}

export interface ComingNextContent {
  items: ComingNextProject[];
}

export interface SiteContentMap {
  hero: HeroContent;
  about: AboutContent;
  services: ServicesContent;
  portfolio: PortfolioContent;
  contact: ContactContent;
  writing: WritingSectionContent;
  comingNext: ComingNextContent;
}

export type SiteContentKey = keyof SiteContentMap;

