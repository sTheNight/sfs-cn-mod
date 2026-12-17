import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/aqua/tabs";
import { Alert, AlertDescription } from "@/components/aqua/alert";
import { CopyButton } from "@/components/aqua/copy-button";

interface TutorialStep {
  title: string;
  description: string;
  code?: string;
}

const ANDROID_STEPS: TutorialStep[] = [
  {
    title: "下载模组文件",
    description: "在本站找到需要的模组，点击“下载”按钮，将 ZIP 文件下载到手机。",
  },
  {
    title: "解压模组文件",
    description:
      "使用文件管理器（如 MT 管理器、ES 文件浏览器等）找到下载的 ZIP 文件，解压后会得到 pack 文件或文件夹。",
    code: "模组文件夹：Parts / Textures Packs",
  },
  {
    title: "定位游戏目录",
    description: "找到 SFS 游戏数据目录，路径通常为：某些手机系统的路径可能位于 data 内。",
    code: "/storage/emulated/0/Android/media/com.StefMorojna.SpaceflightSimulator/Mods/Custom_Assets/Parts/",
  },
  {
    title: "复制模组文件",
    description: "将解压后的模组文件夹复制到游戏目录下的对应位置：",
    code: "• pack 模组 → Parts/\n• 涂装模组 → Textures Packs/",
  },
  {
    title: "启动游戏验证",
    description:
      "重新启动 SFS，在主页面等待片刻，待模组加载器内显示该模组即为加载成功（注意下方的报错信息）。",
  },
];

const IOS_STEPS: TutorialStep[] = [
  {
    title: "下载并解压文件",
    description: "下载模组 ZIP 文件后，将其解压。",
  },
  {
    title: "定位游戏目录",
    description: "iOS 游戏数据路径为：",
    code: "我的设备\\Spaceflight Simulator",
  },
  {
    title: "放置模组文件",
    description:
      "将解压后的模组移动到游戏目录的 Parts 或 Textures Packs 文件夹中，操作方式与 Android 类似。",
  },
  {
    title: "验证与排错",
    description:
      "重启游戏检查模组是否生效。iOS 系统对文件权限要求严格，如遇问题请检查文件读写权限。",
  },
];

const PC_STEPS: TutorialStep[] = [
  {
    title: "下载模组文件",
    description: "从本站下载需要的模组 ZIP 文件，解压到电脑任意位置。",
  },
  {
    title: "找到游戏安装目录",
    description:
      "Steam 版 SFS 的存档和模组路径通常为：也可以在 Steam 库中右键游戏 → 管理 → 浏览本地文件。",
    code: "你的 Steam 安装位置\\SteamLibrary\\steamapps\\common\\Spaceflight Simulator\\Spaceflight Simulator Game",
  },
  {
    title: "放置模组文件",
    description: "在游戏目录下创建或找到以下文件夹，将模组文件放入：",
    code: "• 部件 → Spaceflight Simulator\\Parts\n• 涂装 → Spaceflight Simulator\\Textures Packs",
  },
  {
    title: "启动游戏",
    description: "通过 Steam 启动游戏，进入游戏检查新部件是否正常显示。",
  },
];

const QA_STEPS: TutorialStep[] = [
  {
    title: "部件名称显示为空白",
    description:
      "这是汉化模组的常见问题，说明汉化文件未正确加载或编码格式不匹配。解决方法：确保下载的是对应游戏版本的汉化包，并尝试重新安装汉化模组。",
  },
  {
    title: "模组部件不显示或显示异常",
    description:
      "可能原因：贴图文件缺失、模型文件损坏或与其他模组冲突。解决方法：检查模组文件是否完整，关闭其他模组测试，并查看游戏日志获取详细错误信息。",
  },
  {
    title: "如何卸载模组？",
    description:
      "找到游戏目录中对应的模组文件或文件夹，直接删除即可。建议：安装新模组前截图记录原有文件，方便卸载时恢复。",
  },
  {
    title: "多个模组能否同时安装？",
    description:
      "可以，但需要注意模组之间可能存在冲突。建议：一次只安装一个新模组，测试正常后再安装下一个，避免同时安装功能重复的模组。",
  },
  {
    title: "存档会受模组影响吗？",
    description:
      "使用模组部件建造的火箭存档，在卸载模组后可能无法正常加载（部件会消失）。建议：使用模组前备份存档，重要作品建议导出蓝图保存。",
  },
];

export function TutorialView() {
  const renderSteps = (steps: TutorialStep[]) => (
    <div className="space-y-3">
      {steps.map((step, idx) => (
        <div
          key={idx}
          className="rounded-lg border border-[#b9bec7] bg-white p-3.5 shadow-xs"
        >
          <div className="flex items-start gap-3">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-[var(--aqua-edge,#1c5fb8)] bg-[linear-gradient(180deg,var(--aqua-gel-hi,#b9dcff)_0%,var(--aqua-accent,#2f7de0)_55%,var(--aqua-gel-light,#6cb0f7)_100%)] text-xs font-bold text-white shadow-xs">
              {idx + 1}
            </span>
            <div className="min-w-0 flex-1 space-y-1.5">
              <h3 className="text-[13px] font-bold text-[#1f242b]">
                {step.title}
              </h3>
              <p className="text-[12px] leading-relaxed text-[#4f555e]">
                {step.description}
              </p>
              {step.code && (
                <div className="flex items-center justify-between gap-2 rounded border border-[#c6cad2] bg-[#f4f6fa] px-2.5 py-2 font-mono text-[11px] text-[#262a30] shadow-inner">
                  <pre className="whitespace-pre-wrap break-all">
                    {step.code}
                  </pre>
                  <CopyButton text={step.code} />
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-3xl p-4 sm:p-6">
      <Tabs defaultValue="android" className="w-full">
        <TabsList>
          <TabsTrigger value="android">安卓</TabsTrigger>
          <TabsTrigger value="ios">iOS</TabsTrigger>
          <TabsTrigger value="pc">PC</TabsTrigger>
          <TabsTrigger value="qa">常见问题</TabsTrigger>
        </TabsList>

        <TabsContent value="android" className="space-y-3">
          {renderSteps(ANDROID_STEPS)}
          <Alert variant="default">
            <AlertDescription className="text-xs">
              <strong>小技巧：</strong>
              如果游戏加载模组速度过慢，可以尝试断网重启或开启 VPN。交流群：923038827
            </AlertDescription>
          </Alert>
        </TabsContent>

        <TabsContent value="ios" className="space-y-3">
          {renderSteps(IOS_STEPS)}
        </TabsContent>

        <TabsContent value="pc" className="space-y-3">
          <Alert variant="warning">
            <AlertDescription className="text-xs">
              重要提示：Steam 版 SFS 的模组安装路径与手机版不同，请注意区分。
            </AlertDescription>
          </Alert>
          {renderSteps(PC_STEPS)}
          <Alert variant="default">
            <AlertDescription className="text-xs">
              <strong>小技巧：</strong>
              PC 版是本地加载，加载模组速度极快。
            </AlertDescription>
          </Alert>
        </TabsContent>

        <TabsContent value="qa" className="space-y-3">
          {renderSteps(QA_STEPS)}
          <Alert variant="default">
            <AlertDescription className="text-xs">
              反馈交流：如遇其他问题，欢迎加入 QQ 群 923038827 交流讨论，或向模组作者反馈 bug。
            </AlertDescription>
          </Alert>
        </TabsContent>
      </Tabs>
    </div>
  );
}
