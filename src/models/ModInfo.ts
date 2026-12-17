import type { ModCategory } from "./Category";

export interface ModRequirement {
  name: string;
  note?: string;
}

export interface ModDataConfig {
  depsEnabled?: boolean;
}

export interface ModData {
  config?: ModDataConfig;
  files: ModInfo[];
}

export interface ModInfo {
  name: string;
  type: string;
  size: string;
  date: string;
  desc: string;
  link: string;
  pwd: number | string;
  tags: string[];
  category: ModCategory;
  images?: string[];
  version: string;
  author: string;
  heat?: string;
  compat: string;
  installType?: string;
  installUrl?: string;
  sha256?: string;
  requirements?: ModRequirement[];
}
