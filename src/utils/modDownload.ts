import type { ModInfo, ModRequirement } from "@/models/ModInfo";
import { modConfig } from "@/data/modInfo";
import type { DownloadMode } from "@/stores/settings";
import { toast } from "@/components/aqua/toast";

export function getModPwd(mod: ModInfo): string | null {
  if (mod.pwd === undefined || mod.pwd === null) return null;
  const str = String(mod.pwd).trim();
  if (!str || str === "0" || str === "false" || str === "null") return null;
  return str;
}

export function getDirectDownloadUrl(mod: ModInfo): string | null {
  const raw = mod.installUrl?.trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

export function getDownloadButtonLabel(mod: ModInfo, mode: DownloadMode): string {
  if (mode === "direct" && getDirectDownloadUrl(mod)) {
    return "直链下载";
  }
  return "蓝奏云下载";
}

export function getActiveRequirements(mod: ModInfo): ModRequirement[] {
  if (modConfig.depsEnabled === false) return [];
  if (!Array.isArray(mod.requirements)) return [];
  return mod.requirements.filter((r) => Boolean(r?.name?.trim()));
}

export function executeModDownload(mod: ModInfo, mode: DownloadMode): void {
  const direct = getDirectDownloadUrl(mod);
  if (mode === "direct" && direct) {
    window.open(direct, "_blank", "noopener,noreferrer");
    return;
  }
  if (mode === "direct" && !direct) {
    toast({ title: "此资源未配置直链，已改用蓝奏云下载" });
  }
  window.open(mod.link, "_blank", "noopener,noreferrer");
}

export async function copyModPwd(pwd: string): Promise<void> {
  if (navigator.clipboard) {
    await navigator.clipboard.writeText(pwd);
    toast({ title: `已复制提取码：${pwd}` });
  } else {
    toast({ title: `提取码：${pwd}`, variant: "warning" });
  }
}
