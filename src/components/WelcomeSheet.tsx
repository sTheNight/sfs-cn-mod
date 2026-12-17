import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/aqua/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/aqua/alert";
import { Button } from "@/components/aqua/button";
import { Checkbox } from "@/components/aqua/checkbox";
import { Label } from "@/components/aqua/label";
import { useSettings } from "@/stores/settings";

export function WelcomeSheet() {
  const { settings, updateSettings } = useSettings();
  const [open, setOpen] = useState(!settings.neverShowWarningDialog);
  const [dontShowAgain, setDontShowAgain] = useState(
    settings.neverShowWarningDialog,
  );

  const handleEnter = () => {
    if (dontShowAgain) {
      updateSettings({ neverShowWarningDialog: true });
    }
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md p-0 overflow-hidden">
        <div className="aqua-brushed-bar flex items-center gap-2 border-b border-[#9ea3ac] px-4 py-2">
          <img src="/favicon.webp" alt="" className="size-4 rounded-xs" />
          <DialogHeader className="p-0 space-y-0">
            <DialogTitle className="text-[13px] font-semibold text-[#33383f] [text-shadow:0_1px_0_rgba(255,255,255,0.75)]">
              欢迎访问 SFS 汉化模组站
            </DialogTitle>
          </DialogHeader>
        </div>

        <div className="aqua-pinstripe space-y-3 p-4">
          <Alert variant="warning">
            <AlertTitle>使用须知</AlertTitle>
            <AlertDescription className="whitespace-pre-line text-xs leading-relaxed">
              {"本站所有模组均为汉化版本，仅供学习交流使用。\n下载前请确认您已了解模组安装方法。"}
            </AlertDescription>
          </Alert>

          <p className="text-xs text-[#4b515a]">
            由于个人精力问题本站维护放缓，如有需要请访问{" "}
            <a
              href="https://sfszhmod.pages.dev/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[#1c5fb8] underline"
            >
              原站点
            </a>
          </p>

          <div className="flex items-center justify-between pt-2">
            <label className="flex cursor-pointer items-center gap-2">
              <Checkbox
                checked={dontShowAgain}
                onCheckedChange={(v) => setDontShowAgain(Boolean(v))}
              />
              <Label className="cursor-pointer text-xs text-[#444952]">
                不再显示
              </Label>
            </label>
            <Button size="sm" onClick={handleEnter}>
              进入
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
