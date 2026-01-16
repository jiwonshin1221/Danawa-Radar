export interface CarModel {
  id: string;
  name: string;
  manufacturer: string;
  nation: 'domestic' | 'export';
  sales: number;
  prevSales: number;
  rank: number;
  prevRank: number;
  imageUrl?: string;
}

const MANUFACTURERS = {
  domestic: ['Hyundai', 'Kia', 'Genesis', 'KG Mobility', 'Renault Korea', 'Chevrolet'],
  export: ['BMW', 'Mercedes-Benz', 'Audi', 'Tesla', 'Lexus', 'Volvo', 'Porsche']
};

const CAR_NAMES = {
  domestic: [
    'Grandeur', 'Santa Fe', 'Sorento', 'Sportage', 'Carnival', 'Avante', 'Sonata', 
    'GV80', 'G80', 'Torres', 'Tuscan', 'Palisade', 'Ray', 'Morning', 'Casper',
    'K8', 'K5', 'Seltos', 'GV70', 'Korando'
  ],
  export: [
    '5 Series', 'E-Class', 'Model Y', 'ES', 'X5', 'GLE', 'S-Class', 'Taycan',
    'XC60', '3 Series', 'C-Class', 'Model 3', 'X3', 'GLC', 'Cayenne', 'Panamera',
    'A6', 'Q5', 'IX3', 'EQE'
  ]
};

function generateRandomModels(count: number, nation: 'domestic' | 'export'): CarModel[] {
  return Array.from({ length: count }).map((_, i) => {
    const name = CAR_NAMES[nation][i % CAR_NAMES[nation].length];
    const prevSales = Math.floor(Math.random() * 4000) + 100; // 100 ~ 4100
    // Generate sales with some "rising" trend logic for some items
    const isRising = Math.random() > 0.6;
    const sales = isRising 
      ? Math.floor(prevSales * (1 + Math.random() * 0.8)) // up to 80% increase
      : Math.floor(prevSales * (0.8 + Math.random() * 0.4)); // -20% to +20%
    
    const prevRank = Math.floor(Math.random() * 50) + 1;
    // Rank improves if sales increase (roughly)
    const rankChange = isRising ? Math.floor(Math.random() * 10) + 1 : -Math.floor(Math.random() * 5);
    const rank = Math.max(1, prevRank - rankChange);

    return {
      id: `${nation}-${i}`,
      name: name,
      manufacturer: MANUFACTURERS[nation][Math.floor(Math.random() * MANUFACTURERS[nation].length)],
      nation,
      sales,
      prevSales,
      rank,
      prevRank
    };
  });
}

// Generate data
export const DOMESTIC_MODELS = generateRandomModels(20, 'domestic');
export const EXPORT_MODELS = generateRandomModels(20, 'export');

// Scoring Logic as requested
// score = 0.55 * z(mom_abs) + 0.35 * z(mom_pct) + 0.10 * z(rank_change)
function calculateZScore(value: number, mean: number, stdDev: number) {
  if (stdDev === 0) return 0;
  return (value - mean) / stdDev;
}

function getStandardDeviation(array: number[], mean: number) {
  return Math.sqrt(array.map(x => Math.pow(x - mean, 2)).reduce((a, b) => a + b) / array.length);
}

export function calculateScores(models: CarModel[]) {
  // 1. Calculate raw metrics
  const modelsWithMetrics = models.map(m => {
    const momAbs = m.sales - m.prevSales;
    const momPct = m.prevSales === 0 ? 0 : momAbs / m.prevSales; // Simple handle for 0
    // Capped at 5 (500%) as suggested
    const momPctCapped = Math.min(momPct, 5); 
    const rankChange = m.prevRank - m.rank; // Positive is good (rank went up, number went down)
    
    return { ...m, momAbs, momPctCapped, rankChange };
  });

  // 2. Filter candidates (MomAbs > 0) per requirement, but for the list we might want to show all positive ones
  const candidates = modelsWithMetrics.filter(m => m.momAbs > 0);
  
  if (candidates.length === 0) return [];

  // 3. Stats for Z-score
  const absValues = candidates.map(c => c.momAbs);
  const pctValues = candidates.map(c => c.momPctCapped);
  const rankValues = candidates.map(c => c.rankChange);

  const meanAbs = absValues.reduce((a, b) => a + b, 0) / absValues.length;
  const meanPct = pctValues.reduce((a, b) => a + b, 0) / pctValues.length;
  const meanRank = rankValues.reduce((a, b) => a + b, 0) / rankValues.length;

  const stdAbs = getStandardDeviation(absValues, meanAbs);
  const stdPct = getStandardDeviation(pctValues, meanPct);
  const stdRank = getStandardDeviation(rankValues, meanRank);

  // 4. Calculate Final Score
  const scoredModels = candidates.map(c => {
    const zAbs = calculateZScore(c.momAbs, meanAbs, stdAbs);
    const zPct = calculateZScore(c.momPctCapped, meanPct, stdPct);
    const zRank = calculateZScore(c.rankChange, meanRank, stdRank);

    const score = (0.55 * zAbs) + (0.35 * zPct) + (0.10 * zRank);
    
    return { ...c, score, zAbs, zPct, zRank };
  });

  // Sort by score descending
  return scoredModels.sort((a, b) => b.score - a.score);
}
