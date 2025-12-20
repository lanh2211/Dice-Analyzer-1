import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: "up" | "down" | "neutral";
  className?: string;
  description?: string;
}

export function StatCard({ title, value, icon, className, description }: StatCardProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "glass-card p-6 rounded-2xl relative overflow-hidden group",
        "hover:bg-card/90 transition-all duration-300",
        "border border-border/50",
        className
      )}
    >
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity scale-150 transform translate-x-2 -translate-y-2">
        {icon}
      </div>
      
      <div className="flex items-center gap-4 mb-4">
        <div className="p-3 bg-secondary/50 rounded-xl text-primary ring-1 ring-white/10">
          {icon}
        </div>
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          {title}
        </h3>
      </div>
      
      <div className="space-y-1">
        <div className="text-3xl font-bold font-mono tracking-tighter text-foreground">
          {value}
        </div>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      
      {/* Decorative gradient line at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
    </motion.div>
  );
}
