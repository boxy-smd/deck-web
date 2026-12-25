import { NextResponse } from 'next/server'

// Supabase pauses free projects whose database gets too few queries in a week,
// and Deck uses it only to store images, so real visits may not be enough.
// Each lookup below makes Supabase query its database. The file does not exist
// on purpose: no key is needed and nothing depends on a real image.
// The schedule is in vercel.json. The Hobby plan runs each entry once a day.
const LOOKUP_URL =
  'https://sopnaeuyucbhwyimmrpn.supabase.co/storage/v1/object/info/public/uploads/keep-awake'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const response = await fetch(LOOKUP_URL, {
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    })
    const body: { code?: string } = await response.json()

    // "NoSuchKey" means the database was queried and the file is not there.
    if (body.code === 'NoSuchKey') {
      return NextResponse.json({ awake: true })
    }

    console.error('Unexpected answer from Supabase Storage', body.code)
  } catch (error) {
    console.error('Supabase Storage did not answer', error)
  }

  return NextResponse.json({ awake: false }, { status: 502 })
}
