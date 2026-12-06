import { NextResponse } from 'next/server';
import { selectHealingRecommendations, HEALING_PLACES } from '@/lib/healingCatalog';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const budget = Number(searchParams.get('budget') || 150000);
  const q = searchParams.get('q') || '';
  const region = searchParams.get('region') || 'Semua';

  const plan = selectHealingRecommendations({ budget, queryText: q, region });
  return NextResponse.json({
    status: 'OK',
    budget,
    region,
    allPlaces: HEALING_PLACES,
    recommended: plan.places,
    steps: plan.steps,
  });
}
