import type { Variant, ExperimentWithVariants } from "@shared/schema";

export function calculateConversionRate(variant: Variant): number {
  if (!variant.visits || variant.visits === 0) return 0;
  return (variant.conversions || 0) / variant.visits;
}

export function calculateZScore(control: Variant, treatment: Variant): number {
  const p1 = calculateConversionRate(control);
  const p2 = calculateConversionRate(treatment);
  const n1 = control.visits || 0;
  const n2 = treatment.visits || 0;

  if (n1 === 0 || n2 === 0) return 0;

  const pooledP = ((control.conversions || 0) + (treatment.conversions || 0)) / (n1 + n2);
  const pooledQ = 1 - pooledP;
  
  if (pooledP === 0 || pooledP === 1) return 0;

  const standardError = Math.sqrt(pooledP * pooledQ * (1/n1 + 1/n2));
  if (standardError === 0) return 0;

  return (p2 - p1) / standardError;
}

export function zScoreToConfidence(zScore: number): number {
  const absZ = Math.abs(zScore);
  if (absZ >= 2.576) return 99;
  if (absZ >= 1.96) return 95;
  if (absZ >= 1.645) return 90;
  if (absZ >= 1.28) return 80;
  return Math.min(80, Math.round(absZ / 1.28 * 80));
}

export function calculateStatisticalSignificance(
  experiment: ExperimentWithVariants
): {
  isSignificant: boolean;
  confidence: number;
  winner: Variant | null;
  zScore: number;
  controlRate: number;
  bestRate: number;
  improvement: number;
} {
  const { variants } = experiment;
  
  if (!variants || variants.length < 2) {
    return {
      isSignificant: false,
      confidence: 0,
      winner: null,
      zScore: 0,
      controlRate: 0,
      bestRate: 0,
      improvement: 0,
    };
  }

  const control = variants.find(v => v.isControl) || variants[0];
  const controlRate = calculateConversionRate(control);
  
  let bestVariant = control;
  let bestRate = controlRate;
  let maxZScore = 0;
  
  for (const variant of variants) {
    if (variant.id === control.id) continue;
    
    const rate = calculateConversionRate(variant);
    const zScore = calculateZScore(control, variant);
    
    if (rate > bestRate && Math.abs(zScore) > Math.abs(maxZScore)) {
      bestVariant = variant;
      bestRate = rate;
      maxZScore = zScore;
    }
  }

  const confidence = zScoreToConfidence(maxZScore);
  const isSignificant = confidence >= 95;
  const improvement = controlRate > 0 ? ((bestRate - controlRate) / controlRate) * 100 : 0;

  return {
    isSignificant,
    confidence,
    winner: isSignificant && bestVariant.id !== control.id ? bestVariant : null,
    zScore: maxZScore,
    controlRate,
    bestRate,
    improvement,
  };
}

export function selectVariantForVisitor(
  experiment: ExperimentWithVariants,
  sessionId: string
): Variant | null {
  const { variants, status } = experiment;
  
  if (!variants || variants.length === 0 || status !== "running") {
    return null;
  }

  const hash = sessionId.split('').reduce((acc, char) => {
    return ((acc << 5) - acc) + char.charCodeAt(0);
  }, 0);
  
  const normalizedHash = Math.abs(hash) % 100;

  let cumulative = 0;
  for (const variant of variants) {
    cumulative += variant.trafficPercentage || 0;
    if (normalizedHash < cumulative) {
      return variant;
    }
  }

  return variants[0];
}

export function calculateOptimalTrafficDistribution(
  variants: Variant[],
  minimumSampleSize: number = 100
): { variantId: string; suggestedPercentage: number }[] {
  const control = variants.find(v => v.isControl) || variants[0];
  const otherVariants = variants.filter(v => v.id !== control.id);
  
  const rates = variants.map(v => ({
    id: v.id,
    rate: calculateConversionRate(v),
    visits: v.visits || 0,
  }));

  const controlData = rates.find(r => r.id === control.id)!;
  
  const result: { variantId: string; suggestedPercentage: number }[] = [];

  for (const variant of rates) {
    if (variant.visits < minimumSampleSize) {
      result.push({
        variantId: variant.id,
        suggestedPercentage: Math.round(100 / variants.length),
      });
      continue;
    }

    if (variant.rate > controlData.rate * 1.1) {
      result.push({
        variantId: variant.id,
        suggestedPercentage: Math.min(70, Math.round(50 + (variant.rate - controlData.rate) * 100)),
      });
    } else if (variant.rate < controlData.rate * 0.9) {
      result.push({
        variantId: variant.id,
        suggestedPercentage: Math.max(10, Math.round(30 - (controlData.rate - variant.rate) * 50)),
      });
    } else {
      result.push({
        variantId: variant.id,
        suggestedPercentage: Math.round(100 / variants.length),
      });
    }
  }

  const total = result.reduce((sum, r) => sum + r.suggestedPercentage, 0);
  if (total !== 100) {
    const adjustment = (100 - total) / result.length;
    result.forEach(r => r.suggestedPercentage = Math.round(r.suggestedPercentage + adjustment));
  }

  return result;
}
