import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { files, getModInfo } from "@/data/modInfo";
import { categoryRecord } from "@/models/Category";
import type { ModInfo, ModRequirement } from "@/models/ModInfo";
import { useSettings } from "@/stores/settings";
import {
  copyModPwd,
  executeModDownload,
  getActiveRequirements,
  getDownloadButtonLabel,
  getModPwd,
} from "@/utils/modDownload";
import { ModDependencyDialog } from "@/components/ModDependencyDialog";
import { Input } from "@/components/aqua/input";
import { Button } from "@/components/aqua/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/aqua/select";
import { Alert, AlertDescription } from "@/components/aqua/alert";
import { Badge } from "@/components/aqua/badge";
import { Loader } from "@/components/aqua/loader";
import { Progress } from "@/components/aqua/progress";
import {
  ArrowLeft,
  ArrowRight,
  Copy,
  Download,
  Folder,
  LayoutGrid,
  List,
  RefreshCcw,
  Search,
  X,
} from "lucide-react";

const PAGE_SIZE = 24;
type FilterCategory = "all" | "skin" | "parts";
type SortMode = "default" | "date";

const FILTER_LABELS: Record<FilterCategory, string> = {
  all: "全部分类",
  skin: "涂装包",
  parts: "自定义部件",
};

function matchesFilterCategory(mod: ModInfo, filter: FilterCategory): boolean {
  if (filter === "all") return true;
  const cat = String(mod.category || "").toLowerCase();
  return filter === "skin"
    ? cat === "skin"
    : ["engine", "function", "entertain", "dll"].includes(cat);
}

function parseModDate(dateStr: string): number {
  const ts = Date.parse(dateStr);
  return Number.isNaN(ts) ? 0 : ts;
}

export function ModView() {
  const navigate = useNavigate();
  const { settings } = useSettings();

  const [allMods, setAllMods] = useState<ModInfo[]>(files);
  const [isLoading, setIsLoading] = useState(files.length === 0);
  const [loadError, setLoadError] = useState("");
  const [category, setCategory] = useState<FilterCategory>("all");
  const [sortMode, setSortMode] = useState<SortMode>("default");
  const [searchInput, setSearchInput] = useState("");
  const [appliedKeyword, setAppliedKeyword] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showNotice, setShowNotice] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [depDialog, setDepDialog] = useState<{
    mod: ModInfo;
    requirements: ModRequirement[];
  } | null>(null);

  const loadData = async (forceRefresh = false) => {
    setIsLoading(true);
    setLoadError("");
    try {
      const data = await getModInfo(forceRefresh);
      setAllMods([...data]);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (files.length === 0) {
      void loadData();
    }
  }, []);

  const filteredMods = useMemo(() => {
    const kw = appliedKeyword.trim().toLowerCase();
    const filtered = allMods.filter((mod) => {
      if (!matchesFilterCategory(mod, category)) return false;
      if (!kw) return true;
      return (
        mod.name.toLowerCase().includes(kw) ||
        mod.author.toLowerCase().includes(kw) ||
        mod.desc.toLowerCase().includes(kw) ||
        mod.tags.some((tag) => tag.toLowerCase().includes(kw))
      );
    });
    if (sortMode === "date") {
      return [...filtered].sort(
        (a, b) => parseModDate(b.date) - parseModDate(a.date),
      );
    }
    return filtered;
  }, [allMods, category, sortMode, appliedKeyword]);

  const totalPages = Math.max(1, Math.ceil(filteredMods.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedMods = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredMods.slice(start, start + PAGE_SIZE);
  }, [filteredMods, safePage]);

  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    setAppliedKeyword(searchInput);
    setCurrentPage(1);
  };

  const handleCategoryChange = (val: string) => {
    setCategory(val as FilterCategory);
    setCurrentPage(1);
  };

  const handleSortChange = (val: string) => {
    setSortMode(val as SortMode);
    setCurrentPage(1);
  };

  const handleDownloadClick = (mod: ModInfo) => {
    const reqs = getActiveRequirements(mod);
    if (reqs.length > 0) {
      setDepDialog({ mod, requirements: reqs });
      return;
    }
    executeModDownload(mod, settings.downloadMode);
  };

  const openDetails = (mod: ModInfo) => {
    navigate(`/mods/${encodeURIComponent(mod.name)}`);
  };

  return (
    <div className="flex flex-col">
      {/* Finder Brushed-Metal Toolbar */}
      <div className="aqua-brushed-bar flex flex-col gap-2 border-b border-[#a2a7b0] px-3 py-2.5 sm:px-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="flex items-center justify-between gap-2 sm:justify-start">
            {/* View Switcher (Icon Grid vs List) */}
            <div className="inline-flex h-8 items-center rounded-full border border-[#8b909a] bg-white/70 p-0.5 shadow-inner">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                title="图标视图"
                className={`rounded-full px-2.5 py-1 text-xs transition ${
                  viewMode === "grid"
                    ? "bg-[linear-gradient(180deg,var(--aqua-gel-light,#6cb0f7),var(--aqua-accent,#2f7de0))] text-white shadow-xs"
                    : "text-[#4a5059] hover:text-black"
                }`}
              >
                <LayoutGrid className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                title="列表视图"
                className={`rounded-full px-2.5 py-1 text-xs transition ${
                  viewMode === "list"
                    ? "bg-[linear-gradient(180deg,var(--aqua-gel-light,#6cb0f7),var(--aqua-accent,#2f7de0))] text-white shadow-xs"
                    : "text-[#4a5059] hover:text-black"
                }`}
              >
                <List className="size-3.5" />
              </button>
            </div>

            <Badge variant="secondary" className="h-7 gap-1.5 text-[11px] sm:order-last">
              <Folder className="size-3" />
              共 {filteredMods.length} 个文件
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
            <Select value={category} onValueChange={handleCategoryChange}>
              <SelectTrigger className="h-8 w-full min-w-0 text-xs sm:w-auto sm:min-w-[120px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>分类</SelectLabel>
                  {(Object.keys(FILTER_LABELS) as FilterCategory[]).map((key) => (
                    <SelectItem key={key} value={key}>
                      {FILTER_LABELS[key]}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select value={sortMode} onValueChange={handleSortChange}>
              <SelectTrigger className="h-8 w-full min-w-0 text-xs sm:w-auto sm:min-w-[116px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>排序</SelectLabel>
                  <SelectItem value="default">默认排序</SelectItem>
                  <SelectItem value="date">最近更新</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        <form
          onSubmit={handleSearch}
          className="flex w-full items-center gap-1.5 lg:w-auto"
        >
          <div className="relative flex-1 sm:w-56">
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="请输入关键字"
              className="h-8 pr-7 text-xs"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setAppliedKeyword("");
                  setCurrentPage(1);
                }}
                className="absolute top-1/2 right-2 -translate-y-1/2 text-[#7a8089] hover:text-[#33383f]"
                aria-label="清除"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
          <Button type="submit" size="sm" className="h-8 px-3.5">
            <Search className="size-3.5" />
          </Button>
        </form>
      </div>

      {/* Main Content Area */}
      <div className="space-y-3 p-3 sm:p-4">
        {showNotice && (
          <Alert variant="warning" className="relative pr-9">
            <AlertDescription className="text-xs leading-relaxed">
              声明：本站所有汉化模组仅供学习交流，请于下载后24小时内删除，禁止用于商业用途。部分模组存在加载完报错、部件名称描述为空白等 bug
            </AlertDescription>
            <button
              type="button"
              onClick={() => setShowNotice(false)}
              aria-label="关闭声明"
              className="absolute top-2.5 right-2.5 rounded-full p-1 text-[#705315] hover:bg-black/10"
            >
              <X className="size-3.5" />
            </button>
          </Alert>
        )}

        {isLoading ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-[#aeb3bc] bg-white/80 py-16 shadow-inner">
            <Loader className="size-8" />
            <div className="w-48">
              <Progress value={68} />
            </div>
            <p className="text-xs text-[#5d636d]">加载中...</p>
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-[#d69894] bg-white/85 py-12 text-center">
            <p className="max-w-md text-xs text-[#b72820]">
              加载失败：{loadError}
            </p>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => void loadData(true)}
            >
              <RefreshCcw className="size-3.5" />
              重试
            </Button>
          </div>
        ) : paginatedMods.length === 0 ? (
          <div className="rounded-lg border border-[#aeb3bc] bg-white/80 py-14 text-center text-xs text-[#69707a] shadow-inner">
            未找到符合条件的模组
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedMods.map((mod) => {
              const cover = mod.images?.[0];
              return (
                <article
                  key={mod.name}
                  className="flex flex-col justify-between overflow-hidden rounded-lg border border-[#aeb3bc] bg-white shadow-[0_1px_2px_rgba(20,30,50,0.08),inset_0_1px_0_#ffffff]"
                >
                  <div>
                    {cover ? (
                      <div
                        onClick={() => openDetails(mod)}
                        className="relative h-36 w-full cursor-pointer overflow-hidden border-b border-[#c9cdd4] bg-[#e9ecf2]"
                      >
                        <img
                          src={cover}
                          alt={`${mod.name}封面`}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-200 hover:scale-103"
                        />
                        <Badge
                          variant="secondary"
                          className="absolute top-2 right-2 text-[10px] shadow-xs"
                        >
                          {categoryRecord[mod.category]}
                        </Badge>
                      </div>
                    ) : (
                      <div
                        onClick={() => openDetails(mod)}
                        className="flex h-20 cursor-pointer items-center justify-between border-b border-[#d5d9e0] bg-[linear-gradient(180deg,#f5f7fa_0%,#e7ebf2_100%)] px-3"
                      >
                        <img
                          src="/icons/finder.png"
                          alt=""
                          className="size-10 opacity-85"
                        />
                        <Badge variant="secondary" className="text-[10px]">
                          {categoryRecord[mod.category]}
                        </Badge>
                      </div>
                    )}

                    <div className="space-y-1.5 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <h2
                          onClick={() => openDetails(mod)}
                          className="cursor-pointer truncate text-[13px] font-bold text-[#1f242b] hover:text-[#1c5fb8] hover:underline"
                          title={mod.name}
                        >
                          {mod.name}
                        </h2>
                        <span className="shrink-0 font-mono text-[11px] text-[#666c75]">
                          {mod.version}
                        </span>
                      </div>

                      <p className="line-clamp-2 text-[12px] leading-snug text-[#585e67]">
                        {mod.desc}
                      </p>

                      <div className="flex flex-wrap items-center gap-1 pt-1">
                        {mod.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} className="px-2 py-0 text-[10px]">
                            {tag}
                          </Badge>
                        ))}
                        {getModPwd(mod) && (
                          <button
                            type="button"
                            onClick={() => void copyModPwd(getModPwd(mod)!)}
                            title="点击复制提取码"
                          >
                            <Badge
                              variant="secondary"
                              className="cursor-pointer gap-1 px-2 py-0 text-[10px] hover:brightness-95"
                            >
                              提取码: {getModPwd(mod)}
                              <Copy className="size-2.5" />
                            </Badge>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#d8dce3] bg-[#f4f6f9] px-3 py-2">
                    <span className="truncate text-[11px] text-[#686e77]">
                      {mod.author} · {mod.size}
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="secondary"
                        className="h-7 px-3 text-xs"
                        onClick={() => openDetails(mod)}
                      >
                        详情
                      </Button>
                      <Button
                        size="sm"
                        className="h-7 px-3 text-xs"
                        onClick={() => handleDownloadClick(mod)}
                      >
                        <Download className="size-3" />
                        {getDownloadButtonLabel(mod, settings.downloadMode)}
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* Classic Mac OS X Finder List View */
          <div className="overflow-x-auto rounded-lg border border-[#aeb3bc] bg-white shadow-inner">
            <table className="w-full border-collapse text-left text-[12px]">
              <thead>
                <tr className="aqua-brushed-bar border-b border-[#aeb3bc] text-[11px] font-semibold text-[#3a3f47]">
                  <th className="px-3 py-2">名称</th>
                  <th className="px-3 py-2">分类</th>
                  <th className="px-3 py-2">作者</th>
                  <th className="px-3 py-2">版本</th>
                  <th className="px-3 py-2">大小</th>
                  <th className="px-3 py-2">更新日期</th>
                  <th className="px-3 py-2 text-right">操作</th>
                </tr>
              </thead>
              <tbody>
                {paginatedMods.map((mod, idx) => (
                  <tr
                    key={mod.name}
                    className={`border-b border-[#e5e8ee] transition-colors hover:bg-[#d5e6fb]/60 ${
                      idx % 2 === 1 ? "bg-[#f4f7fc]" : "bg-white"
                    }`}
                  >
                    <td className="px-3 py-2 font-semibold text-[#1f242b]">
                      <button
                        type="button"
                        onClick={() => openDetails(mod)}
                        className="text-left hover:text-[#1c5fb8] hover:underline"
                      >
                        {mod.name}
                      </button>
                    </td>
                    <td className="px-3 py-2">
                      <Badge variant="secondary" className="text-[10px]">
                        {categoryRecord[mod.category]}
                      </Badge>
                    </td>
                    <td className="px-3 py-2 text-[#555b64]">{mod.author}</td>
                    <td className="px-3 py-2 font-mono text-[11px] text-[#555b64]">
                      {mod.version}
                    </td>
                    <td className="px-3 py-2 text-[#555b64]">{mod.size}</td>
                    <td className="px-3 py-2 text-[#555b64]">{mod.date}</td>
                    <td className="px-3 py-2 text-right">
                      <div className="inline-flex gap-1.5">
                        <Button
                          size="sm"
                          variant="secondary"
                          className="h-6 px-2.5 text-[11px]"
                          onClick={() => openDetails(mod)}
                        >
                          详情
                        </Button>
                        <Button
                          size="sm"
                          className="h-6 px-2.5 text-[11px]"
                          onClick={() => handleDownloadClick(mod)}
                        >
                          {getDownloadButtonLabel(mod, settings.downloadMode)}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Finder Bottom Status & Pagination Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#c4c8d0] bg-[#e9ecf0] px-4 py-2 text-[11px] text-[#555b64]">
        <span>
          共 {filteredMods.length} 个文件 · 第{" "}
          {safePage} / {totalPages} 页
        </span>
        {totalPages > 1 && (
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="secondary"
              className="h-7 px-3 text-xs"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            >
              <ArrowLeft className="size-3" />
              上一页
            </Button>
            <Button
              size="sm"
              variant="secondary"
              className="h-7 px-3 text-xs"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            >
              下一页
              <ArrowRight className="size-3" />
            </Button>
          </div>
        )}
      </div>

      <ModDependencyDialog
        mod={depDialog?.mod ?? null}
        requirements={depDialog?.requirements ?? []}
        onClose={() => setDepDialog(null)}
        onConfirmDownload={(target) =>
          executeModDownload(target, settings.downloadMode)
        }
      />
    </div>
  );
}
