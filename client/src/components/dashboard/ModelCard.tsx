import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownRight, ExternalLink, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ModelCardProps {
  rank: number;
  name: string;
  manufacturer: string;
  sales: number;
  momAbs: number;
  momPct: number;
  rankChange: number;
  score: number;
  url: string;
}

export default function ModelCard({ 
  rank, name, manufacturer, sales, momAbs, momPct, rankChange, score, url 
}: ModelCardProps) {
  
  const isPositive = momAbs > 0;
  
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="overflow-hidden border-border/60 shadow-sm hover:shadow-md transition-shadow group">
        <CardHeader className="p-4 pb-2 flex flex-row items-start justify-between space-y-0">
          <div>
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
              {manufacturer}
            </div>
            <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors">
              {name}
            </h3>
          </div>
          <div className="flex flex-col items-end">
             <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted text-sm font-bold font-mono">
               {rank}
             </div>
             {rankChange !== 0 && (
                <div className={cn(
                  "text-[10px] font-bold mt-1 flex items-center",
                  rankChange > 0 ? "text-positive" : "text-negative"
                )}>
                  {rankChange > 0 ? "▲" : "▼"} {Math.abs(rankChange)}
                </div>
             )}
          </div>
        </CardHeader>
        
        <CardContent className="p-4 pt-2">
          <div className="flex items-baseline gap-1 mb-3">
            <span className="text-2xl font-bold font-mono tracking-tight">
              {sales.toLocaleString()}
            </span>
            <span className="text-xs text-muted-foreground font-medium">units</span>
          </div>

          <div className="flex items-center gap-2">
            <Badge 
              variant="secondary" 
              className={cn(
                "font-mono text-xs px-2 py-0.5 h-6",
                isPositive 
                  ? "bg-positive/10 text-positive hover:bg-positive/20" 
                  : "bg-negative/10 text-negative hover:bg-negative/20"
              )}
            >
              {isPositive ? "+" : ""}{momAbs.toLocaleString()}
            </Badge>
            <Badge 
              variant="outline" 
              className={cn(
                "font-mono text-xs px-2 py-0.5 h-6 border-0",
                isPositive ? "text-positive" : "text-negative"
              )}
            >
              {isPositive ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
              {Math.abs(momPct * 100).toFixed(1)}%
            </Badge>
          </div>
          
          {/* Debug Score - remove in prod */}
          {/* <div className="mt-2 text-[10px] text-muted-foreground/50 font-mono">
            Score: {score.toFixed(3)}
          </div> */}
        </CardContent>

        <CardFooter className="p-0 border-t bg-muted/30">
          <Button 
            variant="ghost" 
            className="w-full h-10 rounded-none text-xs text-muted-foreground hover:text-foreground justify-between px-4 group/btn"
            asChild
          >
            <a href={url} target="_blank" rel="noopener noreferrer">
              <span>View on Danawa</span>
              <ExternalLink className="w-3 h-3 opacity-50 group-hover/btn:opacity-100 transition-opacity" />
            </a>
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
