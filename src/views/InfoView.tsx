import { useEffect, useState } from "react";
import { getSponsorData, type SponsorData } from "@/data/siteExtras";
import { Avatar } from "@/components/aqua/avatar";
import { Badge } from "@/components/aqua/badge";
import { Button } from "@/components/aqua/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/aqua/alert";
import { CopyButton } from "@/components/aqua/copy-button";
import { Globe, Mail, MessageSquare, Tv, Users } from "lucide-react";

type ContactTopic = "submit" | "feedback" | "other";

const TOPIC_HINTS: Record<ContactTopic, { label: string; hint: string }> = {
  submit: {
    label: "模组上架",
    hint: "请附上模组名称、作者、适用版本、简介和下载链接。也可以附上预览图。",
  },
  feedback: {
    label: "问题反馈",
    hint: "请说明出错的模组名称、设备型号或截图，我们会尽快核查修复。",
  },
  other: {
    label: "其他咨询",
    hint: "如有合作、版权或站点相关建议，欢迎通过下方邮箱联系站主。",
  },
};

export function InfoView() {
  const [topic, setTopic] = useState<ContactTopic>("submit");
  const [sponsorData, setSponsorData] = useState<SponsorData | null>(null);

  useEffect(() => {
    void getSponsorData()
      .then(setSponsorData)
      .catch(() => {
        // ignore sponsor load failure
      });
  }, []);

  const links = [
    {
      url: "https://qm.qq.com/q/O3ht3YaZSE",
      label: "CTEG · 群号 689204042",
      icon: MessageSquare,
    },
    {
      url: "https://qm.qq.com/q/vcHrtnKyU8",
      label: "QQ群: 923038827",
      icon: Users,
    },
    {
      url: "https://b23.tv/BMOcJRh",
      label: "B站: A-Future-star",
      icon: Tv,
    },
    {
      url: "https://sfszhmod.pages.dev/",
      label: "原版站点",
      icon: Globe,
    },
    {
      url: "https://sfs-cn-mod.pages.dev/",
      label: "友站: SFS中文模组站",
      icon: Globe,
    },
    {
      url: "https://sfscnmod.7813.cc.cd",
      label: "友站: SFS中文模组",
      icon: Globe,
    },
  ];

  const credits: Array<{
    name: string;
    avatar: string;
    role: string;
    groupNumber?: number;
    groupUrl?: string;
  }> = [
    {
      name: "重铬酸钠",
      avatar:
        "https://testingcf.jsdelivr.net/gh/aaaa111ssf/images@main/%E9%87%8D%E9%93%AC%E9%85%B8%E9%92%A0.webp",
      role: "协助制作",
      groupNumber: 1078113418,
      groupUrl: "https://qm.qq.com/q/elEN4eyqaY",
    },
    {
      name: "蓝鲸公益",
      avatar:
        "https://testingcf.jsdelivr.net/gh/aaaa111ssf/images@main/%E8%93%9D%E9%B2%B8%E5%85%AC%E7%9B%8A.webp",
      role: "子站点托管",
      groupNumber: 879487979,
      groupUrl: "https://qm.qq.com/q/6J9eoSDyWk",
    },
    {
      name: "PS201_",
      avatar:
        "https://testingcf.jsdelivr.net/gh/aaaa111ssf/images@main/PS201_.webp",
      role: "模组辅助测试",
    },
    {
      name: "555_55",
      avatar:
        "https://testingcf.jsdelivr.net/gh/aaaa111ssf/images@main/555_5.webp",
      role: "模组辅助测试",
    },
    {
      name: "10086",
      avatar:
        "https://testingcf.jsdelivr.net/gh/aaaa111ssf/images@main/10086.webp",
      role: "模组辅助测试",
    },
  ];

  const statements = [
    {
      title: "关于下载",
      desc: "所有文件均存储于云盘，点击下载将跳转至对应网盘链接。建议使用浏览器自带下载功能以获得最佳体验。",
      variant: "default" as const,
    },
    {
      title: "免责声明",
      desc: "本站所有汉化模组仅供学习交流使用，请于下载后24小时内删除，禁止用于商业用途。部分模组可能存在加载报错或空白文本等 BUG。",
      variant: "warning" as const,
    },
    {
      title: "交流反馈",
      desc: "QQ群：923038827\nUP主：A Future star\n欢迎反馈汉化问题与模组兼容性情况",
      variant: "default" as const,
    },
  ];

  const wall = sponsorData?.wall ?? [];

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 p-4 sm:p-6">
      {/* About Us */}
      <section className="rounded-lg border border-[#aeb3bc] bg-white p-4 shadow-xs">
        <h2 className="mb-3 border-b border-[#e4e7ec] pb-1.5 text-xs font-bold text-[#3a3f47]">
          关于我们
        </h2>
        <div className="flex flex-wrap items-center gap-4">
          <Avatar
            size="lg"
            shape="circle"
            src="https://testingcf.jsdelivr.net/gh/aaaa111ssf/images@main/A%20Future%20star.webp"
            alt="A Future Star"
          />
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-[#1c5fb8]">
                A Future Star
              </h3>
              <Badge>网站制作者与维护者</Badge>
            </div>
            <p className="text-xs text-[#555b64]">
              这里收录 Spaceflight Simulator 的汉化模组和配套蓝图。欢迎加入玩家群交流。
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <Button
                key={item.url}
                size="sm"
                variant="secondary"
                className="h-8 px-3 text-xs"
                onClick={() => window.open(item.url, "_blank")}
              >
                <Icon className="size-3.5" />
                {item.label}
              </Button>
            );
          })}
        </div>
      </section>

      {/* Contact Owner */}
      <section
        id="contact"
        className="rounded-lg border border-[#aeb3bc] bg-white p-4 shadow-xs"
      >
        <h2 className="mb-3 border-b border-[#e4e7ec] pb-1.5 text-xs font-bold text-[#3a3f47]">
          联系站主
        </h2>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(TOPIC_HINTS) as ContactTopic[]).map((key) => (
            <Button
              key={key}
              size="sm"
              variant={topic === key ? "default" : "secondary"}
              className="h-7 px-3 text-xs"
              onClick={() => setTopic(key)}
            >
              {TOPIC_HINTS[key].label}
            </Button>
          ))}
        </div>
        <p className="mt-2.5 text-xs text-[#555b64]">
          {TOPIC_HINTS[topic].hint}
        </p>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {["2107478976@qq.com", "a2107478976@gmail.com"].map((email) => (
            <div
              key={email}
              className="flex items-center justify-between gap-2 rounded-md border border-[#c6cad2] bg-[#f4f6fa] px-3 py-1.5 text-xs"
            >
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-1.5 font-mono text-[#1c5fb8] hover:underline"
              >
                <Mail className="size-3.5" />
                {email}
              </a>
              <CopyButton text={email} />
            </div>
          ))}
        </div>
      </section>

      {/* Credits */}
      <section className="rounded-lg border border-[#aeb3bc] bg-white p-4 shadow-xs">
        <h2 className="mb-3 border-b border-[#e4e7ec] pb-1.5 text-xs font-bold text-[#3a3f47]">
          鸣谢名单
        </h2>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {credits.map((person) => (
            <div
              key={person.name}
              className="flex items-center justify-between gap-2 rounded-md border border-[#d0d4dc] bg-[#f7f8fa] px-3 py-2"
            >
              <div className="flex items-center gap-2.5">
                <Avatar
                  size="default"
                  src={person.avatar}
                  alt={person.name}
                  initials={person.name}
                />
                <div>
                  <div className="text-xs font-bold text-[#1f242b]">
                    {person.name}
                  </div>
                  <Badge variant="secondary" className="mt-0.5 text-[10px]">
                    {person.role}
                  </Badge>
                </div>
              </div>

              {person.groupUrl && (
                <Button
                  size="sm"
                  variant="secondary"
                  className="h-7 px-2.5 text-[11px]"
                  onClick={() => window.open(person.groupUrl, "_blank")}
                >
                  群 {person.groupNumber}
                </Button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Sponsor Wall */}
      {wall.length > 0 && (
        <section className="rounded-lg border border-[#aeb3bc] bg-white p-4 shadow-xs">
          <h2 className="mb-3 border-b border-[#e4e7ec] pb-1.5 text-xs font-bold text-[#3a3f47]">
            赞助者墙 ({wall.length})
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {wall.map((item, idx) => (
              <Badge
                key={idx}
                variant={item.anonymous ? "secondary" : "default"}
                className="px-2.5 py-0.5 text-[11px]"
              >
                {item.name}
              </Badge>
            ))}
          </div>
        </section>
      )}

      {/* Statements */}
      <section className="space-y-2.5">
        <h2 className="px-1 text-xs font-bold text-[#4a5059]">声明信息</h2>
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
          {statements.map((st) => (
            <Alert key={st.title} variant={st.variant}>
              <AlertTitle className="text-xs">{st.title}</AlertTitle>
              <AlertDescription className="whitespace-pre-line text-[11px] leading-relaxed">
                {st.desc}
              </AlertDescription>
            </Alert>
          ))}
        </div>
      </section>
    </div>
  );
}
