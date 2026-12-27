import { NextResponse } from 'next/server';


export async function GET() {
  console.log('Ping')

  return NextResponse.json({ status: 'ok' });
}