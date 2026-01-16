import { useState, useMemo } from "react";
import Shell from "@/components/layout/Shell";
import FilterBar from "@/components/dashboard/FilterBar";
import ModelCard from "@/components/dashboard/ModelCard";
import { DOMESTIC_MODELS, EXPORT_MODELS, calculateScores } from "@/lib/mock-data";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, Info, Zap } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function Home() {
  const [nation, setNation] = useState<'domestic' | 'export'>('domestic');
  const [minSales, setMinSales] = useState(300);
  const [month, setMonth] = useState('2025-12');
  const [includeNew, setIncludeNew] = useState(true);
  const [loading, setLoading] = useState(false);

  // Simulate data fetch
  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 800);
  };

  // Get raw data based on selection
  const rawData = nation === 'domestic' ? DOMESTIC_MODELS : EXPORT_MODELS;

  // Process data (Score & Filter)
  const processedData = useMemo(() => {
    // 1. Calculate Scores (contains the logic for candidates)
    const scored = calculateScores(rawData);

    // 2. Apply UI Filters (Min Sales, New Entry)
    return scored.filter(item => {
      if (item.sales < minSales) return false;
      if (!includeNew && item.prevSales === 0) return false;
      return true;
    });
  }, [rawData, minSales, nation, includeNew]);

  return (
    <Shell>
      <FilterBar 
        nation={nation}
        setNation={setNation}
        minSales={minSales}
        setMinSales={setMinSales}
        month={month}
        setMonth={setMonth}
        includeNew={includeNew}
        setIncludeNew={setIncludeNew}
        loading={loading}
        onRefresh={handleRefresh}
      />

      {/* Summary / Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-gradient-to-br from-primary/5 to-primary/0 border border-primary/10 rounded-xl p-4 flex items-start gap-3 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
          <div className="p-2 bg-primary/10 rounded-lg text-primary z-10">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="z-10">
            <div className="text-sm font-medium text-muted-foreground">Top Riser</div>
            {processedData.length > 0 ? (
              <>
                <div className="text-xl font-bold mt-1">{processedData[0].name}</div>
                <div className="text-xs text-positive font-mono mt-1 font-medium">
                  +{processedData[0].momAbs.toLocaleString()} units (+{(processedData[0].momPctCapped * 100).toFixed(0)}%)
                </div>
              </>
            ) : (
              <div className="text-sm text-muted-foreground mt-1">-</div>
            )}
          </div>
        </div>
        
        <div className="bg-card border border-border/60 rounded-xl p-4 flex items-start gap-3">
          <div className="p-2 bg-secondary rounded-lg text-foreground">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-medium text-muted-foreground">Rising Models</div>
             <div className="text-xl font-bold mt-1 font-mono">{processedData.length}</div>
             <div className="text-xs text-muted-foreground mt-1">
               Candidates found
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <AnimatePresence mode="popLayout">
          {processedData.map((model) => (
            <ModelCard
              key={model.id}
              rank={model.rank}
              name={model.name}
              manufacturer={model.manufacturer}
              sales={model.sales}
              momAbs={model.momAbs}
              momPct={model.momPctCapped}
              rankChange={model.rankChange}
              score={model.score}
              url={`https://auto.danawa.com/auto/?Work=record&Tab=Model&Month=${month}&Nation=${nation}`}
            />
          ))}
        </AnimatePresence>
      </div>

      {processedData.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-border rounded-xl bg-muted/20">
          <div className="bg-muted p-4 rounded-full mb-4">
            <Info className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium">No models found</h3>
          <p className="text-muted-foreground max-w-sm mt-2">
            Try lowering the minimum sales filter or switching to a different category.
          </p>
        </div>
      )}
      
      <div className="mt-12 mb-4">
        <Alert className="bg-card/50 border border-border/60 shadow-sm">
          <Info className="h-4 w-4 text-primary" />
          <AlertTitle className="text-primary font-medium">Rising Score Methodology</AlertTitle>
          <AlertDescription className="text-muted-foreground text-xs mt-1 leading-relaxed">
            The "Rising Score" is calculated using a weighted formula: <span className="font-mono text-foreground">0.55 × z(MoM Abs) + 0.35 × z(MoM %) + 0.10 × z(Rank Change)</span>. 
            This ensures we highlight models with meaningful absolute growth, not just percentage spikes from low bases.
          </AlertDescription>
        </Alert>
      </div>
    </Shell>
  );
}
