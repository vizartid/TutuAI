import { NextResponse } from 'next/server'

// Placeholder endpoint for future ESP32-S3 hardware integration.
// The handheld console will poll this to report/receive its status.
export async function GET() {
  return NextResponse.json({
    deviceId: 'TTR-A1F3',
    chip: 'ESP32-S3',
    status: 'online',
    battery: 87,
    signal: 'strong',
    firmware: 'v2.4.1',
    lastSync: new Date().toISOString(),
  })
}
