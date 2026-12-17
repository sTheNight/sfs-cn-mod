import type { SponsorData } from "@/data/siteExtras";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/aqua/dialog";
import { Badge } from "@/components/aqua/badge";
import { Button } from "@/components/aqua/button";
import { Heart } from "lucide-react";

interface SponsorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: SponsorData | null;
}

export function SponsorDialog({
  open,
  onOpenChange,
  data,
}: SponsorDialogProps) {
  const qr = data?.qrcodes?.[0];
  const wall = data?.wall ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 overflow-hidden">
        <div className="aqua-brushed-bar flex items-center gap-2 border-b border-[#9ea3ac] px-4 py-2">
          <Heart className="size-4 text-[#e03a2f]" />
          <DialogHeader className="p-0 space-y-0">
            <DialogTitle className="text-[13px] font-semibold">
              {data?.headline || "支持本站"}
            </DialogTitle>
          </DialogHeader>
        </div>

        <div className="aqua-pinstripe max-h-[70dvh] space-y-4 overflow-y-auto p-4">
          <p className="text-xs leading-relaxed text-[#444a54]">
            {data?.intro ||
              "感谢你支持汉化和网站维护。所有模组免费下载，赞助金额自定。"}
          </p>

          <div className="flex flex-col items-center gap-2 rounded-lg border border-[#c3c7cf] bg-white p-4 shadow-xs">
            <img
              src={qr?.img || "/sponsor-qr-v2.png"}
              alt={qr?.label || "赞助二维码"}
              className="size-44 rounded border border-[#d6dae2] object-contain p-1"
            />
            <span className="text-[11px] font-semibold text-[#555b64]">
              {qr?.label || "微信扫码 · 金额自填"}
            </span>
          </div>

          {wall.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#3a3f47]">
                赞助鸣谢 ({wall.length})
              </div>
              <div className="flex flex-wrap gap-1.5 rounded-md border border-[#c3c7cf] bg-white p-2.5">
                {wall.map((item, idx) => (
                  <Badge
                    key={idx}
                    variant={item.anonymous ? "secondary" : "default"}
                    className="px-2 py-0.5 text-[11px]"
                  >
                    {item.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {data?.note && (
            <p className="text-center text-[11px] text-[#6d737c]">
              {data.note}
            </p>
          )}
        </div>

        <div className="flex justify-end border-t border-[#c6cad2] bg-[#eceef2] px-4 py-2">
          <Button size="sm" onClick={() => onOpenChange(false)}>
            关闭
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
