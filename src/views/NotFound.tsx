import { useNavigate } from "react-router-dom";
import { Alert, AlertDescription, AlertTitle } from "@/components/aqua/alert";
import { Button } from "@/components/aqua/button";

export function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-16">
      <Alert variant="destructive">
        <AlertTitle>404 没有找到</AlertTitle>
        <AlertDescription className="text-xs">
          人生无常，大肠包小肠
        </AlertDescription>
      </Alert>
      <Button size="sm" onClick={() => navigate("/")}>
        回到主页
      </Button>
    </div>
  );
}
