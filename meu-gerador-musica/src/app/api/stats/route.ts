import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json({
        total_users: 0,
        today_access: 0,
        total_generations: 0,
        today_generations: 0,
      });
    }

    const supabase = createClient(supabaseUrl, supabaseKey);
    const { data, error } = await supabase.rpc('get_admin_stats');

    if (error) {
      return NextResponse.json({
        total_users: 0,
        today_access: 0,
        total_generations: 0,
        today_generations: 0,
      });
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json({
      total_users: 0,
      today_access: 0,
      total_generations: 0,
      today_generations: 0,
    });
  }
}
