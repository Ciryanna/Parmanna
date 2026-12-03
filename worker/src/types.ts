export type FeedbackKind = 'fix' | 'add';

export interface AiBinding {
  run(model: string, input: Record<string, unknown>): Promise<unknown>;
}

export interface Env {
  AI?: AiBinding;
  GITHUB_OWNER: string;
  GITHUB_REPO: string;
  SITE_URL: string;
  ALLOWED_ORIGINS: string;
  AI_MODEL: string;
  CACHE_TTL_SECONDS?: string;
  GITHUB_TOKEN?: string;
  TURNSTILE_SECRET_KEY?: string;
}

export interface FeedbackSubmission {
  kind: FeedbackKind;
  vol?: string;
  volName?: string;
  lesson?: string;
  lessonNum?: string;
  lessonTitle?: string;
  lessonUrl?: string;
  col?: string;
  colName?: string;
  block?: string;
  blockTitle?: string;
  file?: string;
  excerpt?: string;
  content: string;
  link?: string;
  author?: string;
  website?: string;
  turnstileToken?: string;
}

export interface FeedbackMeta {
  v: 1;
  kind: FeedbackKind;
  vol?: string;
  volName?: string;
  lesson?: string;
  lessonNum?: string;
  lessonTitle?: string;
  lessonUrl?: string;
  col?: string;
  colName?: string;
  block?: string;
  blockTitle?: string;
  file?: string;
  excerpt?: string;
}

export interface GitHubLabel {
  name: string;
}

export interface GitHubIssue {
  number: number;
  state: 'open' | 'closed';
  title: string;
  body: string | null;
  html_url: string;
  comments: number;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
  labels: Array<GitHubLabel | string>;
  pull_request?: unknown;
}

export interface FeedbackItem {
  number: number;
  state: 'open' | 'closed';
  kind: FeedbackKind;
  vol: string;
  volName: string;
  lesson: string;
  lessonNum: string;
  lessonTitle: string;
  col: string;
  colName: string;
  block: string;
  blockTitle: string;
  title: string;
  summary: string;
  link: string;
  comments: number;
  isMultiReport: boolean;
  needsReview: boolean;
  source: 'site' | 'github';
  createdAt: string;
  updatedAt: string;
  closedAt: string | null;
  htmlUrl: string;
  pageUrl: string;
}

export interface TriageResult {
  decision: 'create' | 'duplicate' | 'reject';
  reject_reason?: string;
  duplicate_of?: number;
  clean_title?: string;
  fallback?: boolean;
}
