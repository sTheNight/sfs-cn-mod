import { useNavigate } from "react-router-dom";
import { Button } from "@/components/aqua/button";
import { ArrowUpRight, Box, FileEdit, Globe2, Palette } from "lucide-react";

const CREATOR_TOOLS = [
  {
    name: "涂装包制作",
    desc: "制作部件涂装，打包自己的贴图。",
    url: "https://sfs-texture-pack-maker.pages.dev/",
    icon: Palette,
  },
  {
    name: "行星包制作",
    desc: "设计行星和轨道，生成行星包。",
    url: "https://sfs-planet-pack-generator.pages.dev/",
    icon: Globe2,
  },
  {
    name: "PACK 模组制作",
    desc: "从头制作新的 PACK 模组。",
    url: "https://sfs-pack-maker.pages.dev/",
    icon: Box,
  },
  {
    name: "PACK 编辑器",
    desc: "打开并修改已有的 PACK 文件。",
    url: "https://sfs-pack-editor.pages.dev/",
    icon: FileEdit,
  },
];

export function ToolsView() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 p-4 sm:p-6">
      <section className="rounded-lg border border-[#aeb3bc] bg-white p-4 shadow-xs">
        <h2 className="mb-3 border-b border-[#e4e7ec] pb-1.5 text-xs font-bold text-[#3a3f47]">
          SFS 创作工具
        </h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {CREATOR_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <a
                key={tool.url}
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-3 rounded-lg border border-[#c3c7cf] bg-[linear-gradient(180deg,#ffffff_0%,#f3f5f8_100%)] p-3.5 shadow-xs transition hover:border-[#2f7de0] hover:shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-[var(--aqua-edge,#1c5fb8)] bg-[linear-gradient(180deg,var(--aqua-gel-hi,#b9dcff)_0%,var(--aqua-accent,#2f7de0)_55%,var(--aqua-gel-light,#6cb0f7)_100%)] text-white shadow-xs">
                    <Icon className="size-5" />
                  </div>
                  <div>
                    <div className="text-[13px] font-bold text-[#1f242b] group-hover:text-[#1c5fb8]">
                      {tool.name}
                    </div>
                    <div className="text-[11px] text-[#606670]">{tool.desc}</div>
                  </div>
                </div>
                <ArrowUpRight className="size-4 shrink-0 text-[#7a8089] group-hover:text-[#1c5fb8]" />
              </a>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#d6dae2] bg-[#f6f8fb] px-3 py-2.5 text-xs text-[#4f555e]">
          <span>工具会在新标签页打开。想让更多玩家下载你的作品？</span>
          <Button
            size="sm"
            variant="secondary"
            className="h-7 px-3 text-xs"
            onClick={() => navigate("/info#contact")}
          >
            申请上架模组
          </Button>
        </div>
      </section>
    </div>
  );
}
