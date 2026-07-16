import { NextResponse } from 'next/server'

// Placeholder endpoint: future ESP32-S3 will POST batched offline
// learning sessions here to sync with the cloud database.
export async function POST() {
  return NextResponse.json({
    ok: true,
    syncedAt: new Date().toISOString(),
    sessionsSynced: 0,
  })
}
