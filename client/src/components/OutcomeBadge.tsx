import { cn } from "@/lib/utils";

interface OutcomeBadgeProps {
  type: "win" | "loss" | "pending";
  text?: string;
}

export function OutcomeBadge({ type, text }: OutcomeBadgeProps) {
  const styles = {
    win: "bg-green-500/10 text-green-500 border-green-500/20 shadow-[0_0_10px_rgba(34,197,94,0.1)]",
    loss: "bg-red-500/10 text-red-500 border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.1)]",
    pending: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  };

  const labels = {
    win: "WIN",
    loss: "LOSS",
    pending: "WAITING",
  };

  return (
    <span className={cn(
      "px-2.5 py-0.5 rounded-full text-xs font-bold border tracking-wide uppercase",
      styles[type]
    )}>
      {text || labels[type]}
    </span>
  );
}

interface ResultBadgeProps {
  result: "T" | "X";
}

export function ResultBadge({ result }: ResultBadgeProps) {
  const isT = result === "T";
  
  return (
    <div className="flex items-center gap-2">
      <span className={cn(
        "flex items-center justify-center w-8 h-8 rounded-lg font-bold text-sm border",
        isT 
          ? "bg-blue-500/20 text-blue-400 border-blue-500/30" 
          : "bg-purple-500/20 text-purple-400 border-purple-500/30"
      )}>
        {result}
      </span>
      <span className="text-xs text-muted-foreground font-medium">
        {isT ? "Tài" : "Xỉu"}
      </span>
    </div>
  );
}
