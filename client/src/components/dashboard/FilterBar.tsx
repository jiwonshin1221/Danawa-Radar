import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Calendar, Filter, RefreshCcw } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";

interface FilterBarProps {
  nation: 'domestic' | 'export';
  setNation: (v: 'domestic' | 'export') => void;
  minSales: number;
  setMinSales: (v: number) => void;
  month: string;
  setMonth: (v: string) => void;
  includeNew: boolean;
  setIncludeNew: (v: boolean) => void;
  loading?: boolean;
  onRefresh: () => void;
}

export default function FilterBar({ 
  nation, setNation, minSales, setMinSales, month, setMonth, 
  includeNew, setIncludeNew, loading, onRefresh
}: FilterBarProps) {
  return (
    <div className="flex flex-col gap-4 mb-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            Rising Models
            <span className="inline-flex h-2 w-2 rounded-full bg-red-500 animate-pulse" />
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Identifying top performing vehicle models based on MoM growth and rank velocity.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={month} onValueChange={setMonth}>
            <SelectTrigger className="w-[160px] bg-card shadow-sm border-border/60">
              <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Select Month" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2025-12">Dec 2025</SelectItem>
              <SelectItem value="2025-11">Nov 2025</SelectItem>
              <SelectItem value="2025-10">Oct 2025</SelectItem>
            </SelectContent>
          </Select>
          <Button 
            variant="outline" 
            size="icon" 
            onClick={onRefresh}
            disabled={loading}
            className={cn("shadow-sm border-border/60", loading && "animate-spin")}
          >
            <RefreshCcw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 p-3 bg-card rounded-xl border border-border/60 shadow-sm items-center">
        {/* Toggle Nation */}
        <div className="flex items-center gap-2">
          <div className="bg-muted/50 p-1 rounded-lg flex border border-border/50">
            <button
              onClick={() => setNation('domestic')}
              className={cn(
                "px-4 py-1.5 text-sm font-medium rounded-md transition-all duration-200",
                nation === 'domestic' 
                  ? "bg-background text-foreground shadow-sm ring-1 ring-border/50" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Domestic
            </button>
            <button
              onClick={() => setNation('export')}
              className={cn(
                "px-4 py-1.5 text-sm font-medium rounded-md transition-all duration-200",
                nation === 'export' 
                  ? "bg-background text-foreground shadow-sm ring-1 ring-border/50" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Imported
            </button>
          </div>
        </div>

        <div className="w-px h-8 bg-border hidden sm:block mx-2" />

        {/* Sales Cut Filter */}
        <div className="flex flex-col justify-center flex-1 max-w-xs gap-3 w-full px-2">
          <div className="flex items-center justify-between">
            <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
              Min Sales Volume
            </Label>
            <span className="text-[10px] font-mono font-bold bg-muted px-1.5 py-0.5 rounded text-foreground">
              {minSales.toLocaleString()}+
            </span>
          </div>
          <Slider
            value={[minSales]}
            onValueChange={(vals) => setMinSales(vals[0])}
            max={1000}
            step={50}
            className="w-full"
          />
        </div>

        <div className="w-px h-8 bg-border hidden sm:block mx-2" />

        {/* New Entry Toggle */}
        <div className="flex items-center space-x-2 px-2">
          <Checkbox 
            id="include-new" 
            checked={includeNew} 
            onCheckedChange={(checked) => setIncludeNew(checked as boolean)}
          />
          <label
            htmlFor="include-new"
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
          >
            Include New Entries
          </label>
        </div>
      </div>
    </div>
  );
}
