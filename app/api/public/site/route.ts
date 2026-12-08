import { NextResponse } from 'next/server';
import { getPublicSiteData } from '@/modules/public/service';

export async function GET() {
  const data = await getPublicSiteData();
  return NextResponse.json(data);
}
