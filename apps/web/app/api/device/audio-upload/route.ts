import { NextResponse } from 'next/server'

// Placeholder endpoint: future hardware/app will POST recorded speaking
// audio here for cloud AI speech analysis.
export async function POST() {
  return NextResponse.json({
    ok: true,
    receivedAt: new Date().toISOString(),
    message: 'Audio diterima. Analisis speech akan diproses oleh Cloud AI.',
  })
}
