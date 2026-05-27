export interface ArchitectureItem {
  area: string;
  purpose: string;
  importantFiles: string[];
}

export interface SetupStep {
  step: string;
  status: "success" | "warning" | "failed" | "inferred";
  details: string;
}

export interface SkillItem {
  skillName: string;
  description: string;
  trigger: string;
  procedure: string[];
  verification: string;
}

export interface DojoLevel {
  level: number;
  title: string;
  goal: string;
  tasks: string[];
  estimatedMinutes: number;
}

export interface BossFight {
  title: string;
  description: string;
  acceptanceCriteria: string[];
  filesLikelyTouched: string[];
}

export interface BeforeAfter {
  before: string[];
  after: string[];
  improvementClaim: string;
}

export interface AnalyzeResult {
  repoName: string;
  repoUrl: string;
  repoPath: string;
  summary: string;
  mainLanguage: string;
  stack: string[];
  entrypoints: string[];
  commands: {
    install: string;
    dev: string;
    test: string;
    lint: string;
  };
  architecture: ArchitectureItem[];
  setupTimeline: SetupStep[];
  skillPack: SkillItem[];
  dojoMap: DojoLevel[];
  bossFight: BossFight;
  beforeAfter: BeforeAfter;
  judgeDemoMoment: string;
  analysisSource?: string;
}

export interface GeneratedSkill {
  skillSlug: string;
  skillName: string;
  description: string;
  version: string;
  category: string;
  content: string;
}
