import { useEffect, useState } from "react";
import { getBlueprints } from "@/data/blueprints";
import type { Blueprint } from "@/models/Blueprint";
import { Button } from "@/components/aqua/button";
import { Badge } from "@/components/aqua/badge";
import { Loader } from "@/components/aqua/loader";
import { Progress } from "@/components/aqua/progress";
import { Download, RefreshCcw } from "lucide-react";

export function BlueprintsView() {
  const [items, setItems] = useState<Blueprint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const load = async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      const list = await getBlueprints();
      setItems(list);
    } catch (err) {
      setItems([]);
      setLoadError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20">
        <Loader className="size-8" />
        <div className="w-44">
          <Progress value={60} />
        </div>
        <p className="text-xs text-[#5d636d]">加载中...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
        <p className="text-xs text-[#b72820]">加载失败：{loadError}</p>
        <Button size="sm" variant="secondary" onClick={() => void load()}>
          <RefreshCcw className="size-3.5" />
          重试
        </Button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-16 text-center text-xs text-[#69707a]">
        暂无蓝图数据
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((bp) => (
          <article
            key={bp.id}
            className="flex flex-col justify-between overflow-hidden rounded-lg border border-[#aeb3bc] bg-white shadow-xs"
          >
            <div>
              {bp.images?.[0] && (
                <div className="h-36 w-full overflow-hidden border-b border-[#c9cdd4] bg-[#eef1f6]">
                  <img
                    src={bp.images[0]}
                    alt={bp.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="space-y-2 p-3">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-[13px] font-bold text-[#1f242b]">
                    {bp.name}
                  </h2>
                  <Badge variant="secondary" className="text-[10px]">
                    {bp.format}
                  </Badge>
                </div>

                <p className="text-[12px] leading-snug text-[#555b64]">
                  {bp.desc}
                </p>

                {bp.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {bp.tags.map((tag) => (
                      <Badge key={tag} className="px-2 py-0 text-[10px]">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}

                {bp.requirements?.length > 0 && (
                  <div className="rounded border border-[#d6dae2] bg-[#f6f8fb] p-2 text-[11px]">
                    <div className="mb-1 font-semibold text-[#3a3f47]">
                      前置需求：
                    </div>
                    <ul className="space-y-0.5 text-[#555b64]">
                      {bp.requirements.map((req, idx) => (
                        <li key={idx}>
                          • {req.name}
                          {req.note ? `（${req.note}）` : ""}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#d8dce3] bg-[#f4f6f9] px-3 py-2 text-[11px] text-[#686e77]">
              <span>
                {bp.size} · {bp.date}
              </span>
              <Button
                size="sm"
                className="h-7 px-3 text-xs"
                onClick={() => window.open(bp.link, "_blank")}
              >
                <Download className="size-3" />
                下载
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
