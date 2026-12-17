import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { files, getModInfo } from "@/data/modInfo";
import type { ModInfo, ModRequirement } from "@/models/ModInfo";
import { categoryRecord } from "@/models/Category";
import { useSettings } from "@/stores/settings";
import {
  copyModPwd,
  executeModDownload,
  getActiveRequirements,
  getDownloadButtonLabel,
  getModPwd,
} from "@/utils/modDownload";
import { ModDependencyDialog } from "@/components/ModDependencyDialog";
import { Button } from "@/components/aqua/button";
import { Badge } from "@/components/aqua/badge";
import { Loader } from "@/components/aqua/loader";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/aqua/dialog";
import { toast } from "@/components/aqua/toast";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Share2,
  Star,
} from "lucide-react";

interface Rating {
  count: number;
  average: number;
  myScore: number;
}

export function ModDetails() {
  const { name = "" } = useParams();
  const decodedName = decodeURIComponent(name);
  const navigate = useNavigate();
  const { settings } = useSettings();
  const [depDialog, setDepDialog] = useState<{
    mod: ModInfo;
    requirements: ModRequirement[];
  } | null>(null);

  const [mod, setMod] = useState<ModInfo | undefined>(() =>
    files.find((item) => item.name === decodedName),
  );
  const [isLoading, setIsLoading] = useState(!mod);
  const [loadError, setLoadError] = useState("");

  const [rating, setRating] = useState<Rating>();
  const [isRatingLoading, setIsRatingLoading] = useState(false);
  const [ratingLoadFailed, setRatingLoadFailed] = useState(false);
  const [ratingDialogOpen, setRatingDialogOpen] = useState(false);
  const [pendingRating, setPendingRating] = useState(0);
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setIsLoading(true);
      setLoadError("");
      try {
        const list = await getModInfo();
        if (!active) return;
        setMod(list.find((item) => item.name === decodedName));
      } catch (err) {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : String(err));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [decodedName]);

  useEffect(() => {
    let active = true;
    const fetchRating = async () => {
      setIsRatingLoading(true);
      setRatingLoadFailed(false);
      try {
        const res = await axios.get<Rating>(
          "https://sfszhmod.pages.dev/api/ratings",
          { params: { mod: decodedName } },
        );
        if (!active) return;
        setRating(res.data);
        if (res.data.myScore > 0) setPendingRating(res.data.myScore);
      } catch {
        if (active) setRatingLoadFailed(true);
      } finally {
        if (active) setIsRatingLoading(false);
      }
    };
    void fetchRating();
    return () => {
      active = false;
    };
  }, [decodedName]);

  const handleShare = async () => {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href);
      toast({ title: "已复制" });
    } else {
      toast({ title: "你的浏览器没有 clipboard 对象", variant: "warning" });
    }
  };

  const handleSubmitRating = async () => {
    if (!mod || pendingRating < 1) return;
    setIsSubmittingRating(true);
    try {
      const res = await axios.post<Rating>(
        "https://sfszhmod.pages.dev/api/ratings",
        { mod: mod.name, score: pendingRating },
      );
      setRating(res.data);
      toast({ title: "评分已提交" });
      setRatingDialogOpen(false);
    } catch {
      toast({ title: "评分提交失败", variant: "destructive" });
    } finally {
      setIsSubmittingRating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20">
        <Loader className="size-8" />
        <span className="text-xs text-[#5d636d]">正在加载模组信息...</span>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-xs text-[#b72820]">加载失败：{loadError}</p>
        <Button size="sm" variant="secondary" onClick={() => navigate("/")}>
          返回模组列表
        </Button>
      </div>
    );
  }

  if (!mod) {
    return (
      <div className="p-10 text-center">
        <h2 className="text-base font-bold text-[#33383f]">
          没有找到这个模组
        </h2>
        <p className="mt-1 mb-4 text-xs text-[#69707a]">
          也许不存在，也许你打错名字了
        </p>
        <Button size="sm" onClick={() => navigate("/")}>
          返回模组列表
        </Button>
      </div>
    );
  }

  const avg = Math.min(5, Math.max(0, Number(rating?.average) || 0));
  const images = mod.images ?? [];

  return (
    <div className="flex flex-col">
      {/* Toolbar */}
      <div className="aqua-brushed-bar flex flex-wrap items-center justify-between gap-2 border-b border-[#a2a7b0] px-4 py-2">
        <Button
          size="sm"
          variant="secondary"
          className="h-7 px-3 text-xs"
          onClick={() => navigate("/")}
        >
          <ArrowLeft className="size-3.5" />
          返回模组列表
        </Button>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            className="h-7 px-3 text-xs"
            onClick={() => void handleShare()}
          >
            <Share2 className="size-3.5" />
            分享
          </Button>
          <Button
            size="sm"
            className="h-7 px-4 text-xs"
            onClick={() => {
              const reqs = getActiveRequirements(mod);
              if (reqs.length > 0) {
                setDepDialog({ mod, requirements: reqs });
                return;
              }
              executeModDownload(mod, settings.downloadMode);
            }}
          >
            <Download className="size-3.5" />
            {getDownloadButtonLabel(mod, settings.downloadMode)}
          </Button>
        </div>
      </div>

      {/* Inspector Content */}
      <div className="mx-auto w-full max-w-3xl space-y-4 p-4 sm:p-6">
        <div className="flex flex-col gap-4 rounded-lg border border-[#aeb3bc] bg-white p-4 shadow-xs sm:flex-row sm:items-start">
          <div className="h-28 w-full shrink-0 overflow-hidden rounded-md border border-[#c3c7cf] bg-[#eef1f6] sm:w-44">
            {images[0] ? (
              <img
                src={images[0]}
                alt={mod.name}
                className="h-full w-full cursor-pointer object-cover"
                onClick={() => {
                  setPreviewIndex(0);
                  setPreviewOpen(true);
                }}
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <img src="/icons/finder.png" alt="" className="size-12" />
              </div>
            )}
          </div>

          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold text-[#1f242b]">{mod.name}</h1>
              <Badge>{categoryRecord[mod.category]}</Badge>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {mod.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-[11px]">
                  {tag}
                </Badge>
              ))}
              {getModPwd(mod) && (
                <button
                  type="button"
                  onClick={() => void copyModPwd(getModPwd(mod)!)}
                  title="点击复制提取码"
                >
                  <Badge className="cursor-pointer gap-1 text-[11px] hover:brightness-95">
                    提取码: {getModPwd(mod)}
                    <Copy className="size-3" />
                  </Badge>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-1 pt-1 text-xs sm:grid-cols-3">
              <div>
                <span className="text-[#737982]">作者: </span>
                <span className="font-semibold">{mod.author}</span>
              </div>
              <div>
                <span className="text-[#737982]">版本: </span>
                <span className="font-mono">{mod.version}</span>
              </div>
              <div>
                <span className="text-[#737982]">兼容版本: </span>
                <span>{mod.compat}</span>
              </div>
              <div>
                <span className="text-[#737982]">更新日期: </span>
                <span>{mod.date}</span>
              </div>
              <div>
                <span className="text-[#737982]">大小: </span>
                <span>{mod.size}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        <section className="rounded-lg border border-[#aeb3bc] bg-white p-4 shadow-xs">
          <h2 className="mb-2 border-b border-[#e4e7ec] pb-1.5 text-xs font-bold text-[#3a3f47]">
            模组简介
          </h2>
          <p className="whitespace-pre-line text-[13px] leading-relaxed text-[#33383f]">
            {mod.desc}
          </p>
        </section>

        {/* Rating */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#aeb3bc] bg-white p-4 shadow-xs">
          <div className="space-y-1">
            <h2 className="text-xs font-bold text-[#3a3f47]">评分</h2>
            {isRatingLoading ? (
              <div className="flex items-center gap-2 text-xs text-[#69707a]">
                <Loader className="size-4" />
                正在加载评分...
              </div>
            ) : ratingLoadFailed ? (
              <p className="text-xs text-[#737982]">评分暂时无法加载</p>
            ) : (rating?.count ?? 0) > 0 ? (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-0.5 text-[#f0a51a]">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className="size-4"
                      fill={star <= Math.round(avg) ? "currentColor" : "none"}
                    />
                  ))}
                </div>
                <span className="text-xs font-semibold text-[#33383f]">
                  {avg.toFixed(1)}
                </span>
                <span className="text-xs text-[#6d737c]">
                  ({rating?.count ?? 0} 人评分)
                </span>
              </div>
            ) : (
              <p className="text-xs text-[#737982]">暂无评分</p>
            )}
          </div>

          <Button
            size="sm"
            variant="secondary"
            onClick={() => setRatingDialogOpen(true)}
          >
            <Star className="size-3.5" />
            编辑评分
          </Button>
        </section>

        {/* Screenshots */}
        {images.length > 0 && (
          <section className="rounded-lg border border-[#aeb3bc] bg-white p-4 shadow-xs">
            <h2 className="mb-3 border-b border-[#e4e7ec] pb-1.5 text-xs font-bold text-[#3a3f47]">
              模组截图 ({images.length})
            </h2>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {images.map((img, idx) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => {
                    setPreviewIndex(idx);
                    setPreviewOpen(true);
                  }}
                  className="overflow-hidden rounded-md border border-[#c3c7cf] bg-[#eef1f6] transition hover:brightness-95"
                >
                  <img
                    src={img}
                    alt={`${mod.name}截图 ${idx + 1}`}
                    loading="lazy"
                    className="h-28 w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Rating Dialog */}
      <Dialog open={ratingDialogOpen} onOpenChange={setRatingDialogOpen}>
        <DialogContent className="max-w-xs p-0 overflow-hidden">
          <div className="aqua-brushed-bar border-b border-[#9ea3ac] px-4 py-2">
            <DialogHeader className="p-0 space-y-0">
              <DialogTitle className="text-[13px] font-semibold">
                为模组评分
              </DialogTitle>
            </DialogHeader>
          </div>
          <div className="aqua-pinstripe flex flex-col items-center gap-4 p-5">
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setPendingRating(star)}
                  className="text-[#f0a51a] transition-transform hover:scale-110"
                >
                  <Star
                    className="size-7"
                    fill={star <= pendingRating ? "currentColor" : "none"}
                  />
                </button>
              ))}
            </div>
            <div className="flex w-full justify-end gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setRatingDialogOpen(false)}
              >
                取消
              </Button>
              <Button
                size="sm"
                disabled={pendingRating < 1 || isSubmittingRating}
                onClick={() => void handleSubmitRating()}
              >
                提交
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Image Lightbox */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-3xl p-2">
          {images[previewIndex] && (
            <div className="relative flex items-center justify-center bg-[#1c1f24] rounded-md overflow-hidden">
              <img
                src={images[previewIndex]}
                alt=""
                className="max-h-[75dvh] w-auto object-contain"
              />
              {images.length > 1 && (
                <>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="absolute left-2 top-1/2 -translate-y-1/2 px-2.5"
                    onClick={() =>
                      setPreviewIndex(
                        (i) => (i - 1 + images.length) % images.length,
                      )
                    }
                  >
                    <ChevronLeft className="size-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="absolute right-2 top-1/2 -translate-y-1/2 px-2.5"
                    onClick={() =>
                      setPreviewIndex((i) => (i + 1) % images.length)
                    }
                  >
                    <ChevronRight className="size-4" />
                  </Button>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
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
