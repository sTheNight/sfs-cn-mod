import { useNavigate } from "react-router-dom";
import type { ModInfo, ModRequirement } from "@/models/ModInfo";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/aqua/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/aqua/alert";
import { Button } from "@/components/aqua/button";
import { ArrowUpRight, Download } from "lucide-react";

interface ModDependencyDialogProps {
  mod: ModInfo | null;
  requirements: ModRequirement[];
  onClose: () => void;
  onConfirmDownload: (mod: ModInfo) => void;
}

export function ModDependencyDialog({
  mod,
  requirements,
  onClose,
  onConfirmDownload,
}: ModDependencyDialogProps) {
  const navigate = useNavigate();

  return (
    <Dialog open={Boolean(mod)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md p-0 overflow-hidden">
        <div className="aqua-brushed-bar border-b border-[#9ea3ac] px-4 py-2">
          <DialogHeader className="p-0 space-y-0">
            <DialogTitle className="text-[13px] font-semibold">
              前置模组提示 — {mod?.name}
            </DialogTitle>
          </DialogHeader>
        </div>

        <div className="aqua-pinstripe space-y-3 p-4">
          <Alert variant="warning">
            <AlertTitle className="text-xs">需要前置模组</AlertTitle>
            <AlertDescription className="text-xs">
              安装此模组前，请确认已下载并安装以下前置模组：
            </AlertDescription>
          </Alert>

          <ul className="space-y-2">
            {requirements.map((req, idx) => (
              <li
                key={idx}
                className="flex items-center justify-between gap-2 rounded-md border border-[#c3c7cf] bg-white px-3 py-2 text-xs shadow-xs"
              >
                <div>
                  <div className="font-bold text-[#1f242b]">{req.name}</div>
                  <div className="text-[11px] text-[#666c75]">
                    {req.note?.trim() || "需先下载并安装该模组"}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  className="h-7 shrink-0 px-2.5 text-[11px]"
                  onClick={() => {
                    onClose();
                    navigate(`/mods/${encodeURIComponent(req.name)}`);
                  }}
                >
                  查看
                  <ArrowUpRight className="size-3" />
                </Button>
              </li>
            ))}
          </ul>

          <div className="flex justify-end gap-2 pt-1">
            <Button size="sm" variant="secondary" onClick={onClose}>
              取消
            </Button>
            <Button
              size="sm"
              onClick={() => {
                if (mod) onConfirmDownload(mod);
                onClose();
              }}
            >
              <Download className="size-3.5" />
              继续下载
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
