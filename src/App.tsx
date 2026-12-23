import {
  Window,
  WindowContent,
  WindowTitle,
  WindowTitlebar,
  TrafficLights,
} from "@/components/aqua/window";
import { Alert, AlertDescription } from "@/components/aqua/alert";
import { Button } from "@/components/aqua/button";

export function App() {
  return (
    <div className="aqua-desktop-wave flex min-h-dvh items-center justify-center p-4">
      <Window className="w-full max-w-lg">
        <WindowTitlebar className="aqua-brushed-bar border-b border-[#a6aab2]">
          <TrafficLights />
          <WindowTitle className="truncate px-20">
            停止维护
          </WindowTitle>
        </WindowTitlebar>

        <WindowContent className="aqua-pinstripe space-y-4 p-6">
          <Alert variant="warning">
            <AlertDescription className="mt-1 space-y-2 text-xs leading-relaxed">
              <p>
                因个人原因已停止维护
              </p>
              <p>
                如需获取模组请使用原站点
              </p>
            </AlertDescription>
          </Alert>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <Button
              size="sm"
              onClick={() =>
                window.open("https://sfszhmod.pages.dev/", "_blank", "noopener,noreferrer")
              }
            >
              前往原站点
            </Button>
          </div>
        </WindowContent>
      </Window>
    </div>
  );
}

export default App;
