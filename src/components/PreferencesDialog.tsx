import React, { useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/aqua/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/aqua/tabs";
import { Label } from "@/components/aqua/label";
import { Switch } from "@/components/aqua/switch";
import { Slider } from "@/components/aqua/slider";
import { Input } from "@/components/aqua/input";
import { Button } from "@/components/aqua/button";
import { RadioGroup, RadioGroupItem } from "@/components/aqua/radio-group";
import { toast } from "@/components/aqua/toast";
import {
  AQUA_ACCENTS,
  type AquaAccentId,
  type DesktopWallpaper,
  type DownloadMode,
  useSettings,
} from "@/stores/settings";

interface PreferencesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PreferencesDialog({
  open,
  onOpenChange,
}: PreferencesDialogProps) {
  const {
    settings,
    updateSettings,
    uploadLocalBackground,
    clearLocalBackground,
    resetSettings,
  } = useSettings();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [urlDraft, setUrlDraft] = useState(settings.imageUrl);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast({ title: "你选择的好像不是图片", variant: "warning" });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: "这背景图有点大了吧（最大 10MB）", variant: "destructive" });
      return;
    }
    try {
      await uploadLocalBackground(file);
      toast({ title: "桌面背景已更新" });
    } catch {
      toast({ title: "图片保存失败，请检查浏览器存储权限", variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg p-0 overflow-hidden">
        <div className="aqua-brushed-bar flex items-center justify-between border-b border-[#9ea3ac] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <img
              src="/icons/system-preferences.png"
              alt=""
              className="size-5"
            />
            <DialogHeader className="p-0 space-y-0">
              <DialogTitle className="text-[13px] font-semibold text-[#33383f] [text-shadow:0_1px_0_rgba(255,255,255,0.75)]">
                系统偏好设置
              </DialogTitle>
            </DialogHeader>
          </div>
        </div>

        <div className="p-4 aqua-pinstripe">
          <Tabs defaultValue="appearance" className="w-full">
            <TabsList>
              <TabsTrigger value="appearance">外观</TabsTrigger>
              <TabsTrigger value="desktop">桌面背景</TabsTrigger>
              <TabsTrigger value="system">操作</TabsTrigger>
            </TabsList>

            <TabsContent value="appearance" className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-[#3a3f47]">
                  Aqua 凝胶色调
                </Label>
                <div className="flex flex-wrap gap-3 pt-1">
                  {(Object.keys(AQUA_ACCENTS) as AquaAccentId[]).map((id) => {
                    const item = AQUA_ACCENTS[id];
                    const active = settings.accent === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => updateSettings({ accent: id })}
                        className="flex items-center gap-1.5 rounded-full border border-[#aeb3bc] bg-white/80 px-2.5 py-1 text-xs text-[#33383f] shadow-xs transition hover:bg-white"
                      >
                        <span
                          className="relative size-3.5 rounded-full border border-black/25 shadow-inner"
                          style={{
                            background: `radial-gradient(circle at 35% 30%, #ffffff, ${item.color} 70%)`,
                          }}
                        />
                        <span className={active ? "font-bold text-[#1c5fb8]" : ""}>
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between rounded-md border border-[#c6cad2] bg-white/75 px-3 py-2.5">
                <div>
                  <Label className="text-xs font-semibold">经典 Aqua 光标</Label>
                  <p className="text-[11px] text-[#6d737c]">
                    使用 Mac OS X 箭头、手型与 I 型光标
                  </p>
                </div>
                <Switch
                  checked={settings.enableAquaCursor}
                  onCheckedChange={(checked) =>
                    updateSettings({ enableAquaCursor: checked })
                  }
                />
              </div>
            </TabsContent>

            <TabsContent value="desktop" className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs font-semibold">桌面壁纸样式</Label>
                <RadioGroup
                  value={settings.wallpaper}
                  onValueChange={(val) =>
                    updateSettings({ wallpaper: val as DesktopWallpaper })
                  }
                  className="grid grid-cols-2 gap-2"
                >
                  {[
                    { value: "wave", label: "Aqua 水波蓝" },
                    { value: "dots", label: "经典点阵灰" },
                    { value: "pinstripe", label: "细条纹 (Pinstripe)" },
                    { value: "custom-image", label: "自定义图片" },
                  ].map((opt) => (
                    <label
                      key={opt.value}
                      className="flex cursor-pointer items-center gap-2 rounded-md border border-[#c6cad2] bg-white/80 px-2.5 py-2 text-xs"
                    >
                      <RadioGroupItem value={opt.value} />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </RadioGroup>
              </div>

              {settings.wallpaper === "custom-image" && (
                <div className="space-y-3 rounded-md border border-[#c6cad2] bg-white/80 p-3">
                  <div className="flex gap-2">
                    <Input
                      value={urlDraft}
                      onChange={(e) => setUrlDraft(e.target.value)}
                      placeholder="/szm.webp 或图片 URL"
                      className="h-8 text-xs"
                    />
                    <Button
                      size="sm"
                      type="button"
                      onClick={() =>
                        updateSettings({
                          imageSource: "url",
                          imageUrl: urlDraft.trim() || "/szm.webp",
                        })
                      }
                    >
                      应用
                    </Button>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                    <Button
                      size="sm"
                      variant="secondary"
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      选择本地图片
                    </Button>
                    {settings.imageSource === "local" && (
                      <Button
                        size="sm"
                        variant="destructive"
                        type="button"
                        onClick={() => void clearLocalBackground()}
                      >
                        清除本地图片
                      </Button>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] text-[#555b64]">
                      <span>模糊强度</span>
                      <span>{settings.imageBlur}px</span>
                    </div>
                    <Slider
                      min={0}
                      max={20}
                      step={1}
                      value={[settings.imageBlur]}
                      onValueChange={([v]) =>
                        updateSettings({ imageBlur: v ?? 0 })
                      }
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] text-[#555b64]">
                      <span>不透明度</span>
                      <span>{Math.round(settings.imageOpacity * 100)}%</span>
                    </div>
                    <Slider
                      min={0.1}
                      max={1}
                      step={0.05}
                      value={[settings.imageOpacity]}
                      onValueChange={([v]) =>
                        updateSettings({ imageOpacity: v ?? 0.85 })
                      }
                    />
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="system" className="space-y-4">
              <div className="space-y-2 rounded-md border border-[#c6cad2] bg-white/80 p-3">
                <div>
                  <Label className="text-xs font-semibold">下载方式</Label>
                  <p className="text-[11px] text-[#6d737c]">
                    优先直链下载 ZIP 文件；若无直链或失败时可切换为蓝奏云
                  </p>
                </div>
                <RadioGroup
                  value={settings.downloadMode}
                  onValueChange={(val) =>
                    updateSettings({ downloadMode: val as DownloadMode })
                  }
                  className="grid grid-cols-2 gap-2 pt-1"
                >
                  {[
                    { value: "lanzou", label: "蓝奏云下载" },
                    { value: "direct", label: "直链下载" },
                  ].map((opt) => (
                    <label
                      key={opt.value}
                      className="flex cursor-pointer items-center gap-2 rounded-md border border-[#c6cad2] bg-white px-2.5 py-2 text-xs"
                    >
                      <RadioGroupItem value={opt.value} />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </RadioGroup>
              </div>

              <div className="flex items-center justify-between rounded-md border border-[#c6cad2] bg-white/80 px-3 py-2.5">
                <div>
                  <Label className="text-xs font-semibold">
                    跳过首次访问提示框
                  </Label>
                  <p className="text-[11px] text-[#6d737c]">
                    下次打开页面时不再弹出免责声明窗口
                  </p>
                </div>
                <Switch
                  checked={settings.neverShowWarningDialog}
                  onCheckedChange={(checked) =>
                    updateSettings({ neverShowWarningDialog: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between rounded-md border border-[#c6cad2] bg-white/80 px-3 py-2.5">
                <div>
                  <Label className="text-xs font-semibold">重置设置</Label>
                  <p className="text-[11px] text-[#6d737c]">
                    清除自定义设置选项
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="destructive"
                  type="button"
                  onClick={() => {
                    void resetSettings();
                    toast({ title: "已恢复默认偏好设置" });
                  }}
                >
                  恢复默认值
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <div className="flex justify-end border-t border-[#c6cad2] bg-[#eceef2] px-4 py-2.5">
          <Button size="sm" onClick={() => onOpenChange(false)}>
            完成
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
