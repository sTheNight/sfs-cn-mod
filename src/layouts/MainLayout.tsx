import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Window,
  WindowContent,
  WindowTitle,
  WindowTitlebar,
  TrafficLights,
} from "@/components/aqua/window";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/aqua/dropdown-menu";
import { AquaCursor } from "@/components/aqua/cursor";
import { Toaster } from "@/components/aqua/toast";
import { PreferencesDialog } from "@/components/PreferencesDialog";
import { WelcomeSheet } from "@/components/WelcomeSheet";
import { SponsorDialog } from "@/components/SponsorDialog";
import { Button } from "@/components/aqua/button";
import { getSponsorData, type SponsorData } from "@/data/siteExtras";
import { useSettings } from "@/stores/settings";
import { cn } from "@/lib/utils";
import { Heart, Rocket, Settings2 } from "lucide-react";

function useMacClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);
  const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${weekdays[now.getDay()]} ${hh}:${mm}`;
}

export function MainLayout() {
  const { settings, localImageObjectUrl } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();
  const clock = useMacClock();
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [sponsorOpen, setSponsorOpen] = useState(false);
  const [sponsorData, setSponsorData] = useState<SponsorData | null>(null);

  useEffect(() => {
    void getSponsorData()
      .then(setSponsorData)
      .catch(() => {});
  }, []);

  const pathname = location.pathname;
  const isMods = pathname === "/" || pathname.startsWith("/mods");
  const isBlueprints = pathname.startsWith("/blueprints");
  const isTools = pathname.startsWith("/tools");
  const isTutorial = pathname.startsWith("/tutorial");
  const isInfo = pathname.startsWith("/info");

  const windowTitle = (() => {
    if (pathname.startsWith("/mods/")) {
      const modName = decodeURIComponent(pathname.replace("/mods/", ""));
      return `${modName} — 模组简介`;
    }
    if (isBlueprints) return "蓝图库 — SFS 汉化中心";
    if (isTools) return "SFS 创作工具";
    if (isTutorial) return "安装教程 — SFS 帮助中心";
    if (isInfo) return "关于 SFS 汉化模组下载中心";
    return "Finder — SFS 汉化模组下载中心";
  })();

  const desktopClass =
    settings.wallpaper === "wave"
      ? "aqua-desktop-wave"
      : settings.wallpaper === "dots"
        ? "aqua-desktop-dots"
        : settings.wallpaper === "pinstripe"
          ? "aqua-desktop-pinstripe"
          : "bg-[#cfd6e0]";

  const customBgSrc =
    settings.wallpaper === "custom-image"
      ? settings.imageSource === "local"
        ? localImageObjectUrl
        : settings.imageUrl
      : null;

  const content = (
    <div
      className={cn(
        "relative flex min-h-dvh flex-col justify-between pt-7",
        desktopClass,
      )}
    >
      {/* Custom Background Layer */}
      {customBgSrc && (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${customBgSrc})`,
            opacity: settings.imageOpacity,
            filter:
              settings.imageBlur > 0
                ? `blur(${settings.imageBlur}px)`
                : undefined,
          }}
        />
      )}

      {/* Classic Mac OS X Top Menubar */}
      <header className="fixed inset-x-0 top-0 z-40 flex h-7 items-center justify-between border-b border-[#9aa0a9] bg-[linear-gradient(180deg,#fcfdfe_0%,#eaedf1_55%,#dcdfe4_100%)] px-3 text-[13px] text-[#262a30] shadow-[0_1px_3px_rgba(20,30,50,0.18)] select-none">
        <div className="flex items-center gap-3 md:gap-5">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-1 rounded px-1.5 py-0.5 font-bold text-[#1c5fb8] hover:bg-[#2f7de0] hover:text-white focus:outline-none"
                aria-label="系统菜单"
              >
                <Rocket className="size-3.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem onClick={() => navigate("/info")}>
                关于 SFS 汉化中心
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setPrefsOpen(true)}>
                系统偏好设置...
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() =>
                  window.open("https://sfszhmod.pages.dev/", "_blank")
                }
              >
                访问原版站点
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() =>
                  window.open("https://github.com/sTheNight/sfs-cn-mod", "_blank")
                }
              >
                GitHub 仓库
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Link
            to="/"
            className="hidden font-bold tracking-tight text-[#1f242b] [text-shadow:0_1px_0_rgba(255,255,255,0.85)] sm:inline"
          >
            SFS 汉化中心
          </Link>

          <nav className="flex items-center gap-0.5 sm:gap-1">
            {[
              { to: "/", label: "模组", active: isMods },
              { to: "/blueprints", label: "蓝图", active: isBlueprints },
              { to: "/tools", label: "工具", active: isTools },
              { to: "/tutorial", label: "教程", active: isTutorial },
              { to: "/info", label: "关于", active: isInfo },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "rounded px-2 py-0.5 text-[12px] transition-colors",
                  item.active
                    ? "bg-[linear-gradient(180deg,var(--aqua-gel-light,#6cb0f7),var(--aqua-accent,#2f7de0))] font-semibold text-white shadow-xs"
                    : "text-[#33383f] hover:bg-black/8",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2 text-[12px]">
          <button
            type="button"
            onClick={() => setPrefsOpen(true)}
            className="flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-black/8"
            title="打开设置"
          >
            <Settings2 className="size-3.5 text-[#49505a]" />
          </button>

          <span className="hidden font-medium text-[#33383f] sm:inline">
            {clock}
          </span>
        </div>
      </header>

      {/* Main Finder Application Window */}
      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-2.5 pt-4 pb-16 sm:px-5 sm:pb-20 md:pt-6">
        <Window className="flex min-h-[calc(100dvh-8rem)] flex-col">
          <WindowTitlebar className="aqua-brushed-bar border-b border-[#a6aab2]">
            <TrafficLights />
            <WindowTitle className="truncate px-20">{windowTitle}</WindowTitle>
          </WindowTitlebar>
          <WindowContent className="flex-1 aqua-pinstripe">
            <Outlet />
          </WindowContent>
        </Window>
      </main>

      {/* Fixed Bottom-Right Sponsor Button */}
      <Button
        size="sm"
        onClick={() => setSponsorOpen(true)}
        className="fixed right-4 bottom-4 z-40 shadow-[0_6px_18px_rgba(20,40,80,0.32)]"
        title="赞助支持"
      >
        <Heart className="size-3.5 fill-current" />
        赞助支持
      </Button>

      <PreferencesDialog open={prefsOpen} onOpenChange={setPrefsOpen} />
      <SponsorDialog
        open={sponsorOpen}
        onOpenChange={setSponsorOpen}
        data={sponsorData}
      />
      <WelcomeSheet />
      <Toaster />
    </div>
  );

  return settings.enableAquaCursor ? <AquaCursor>{content}</AquaCursor> : content;
}
