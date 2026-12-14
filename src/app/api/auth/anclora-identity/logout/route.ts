import { NextResponse } from 'next/server'
import { clearDataLabSession } from '@/lib/datalab-auth'
import { getAncloraIdentityConfig } from '@/lib/anclora-identity/env'
import { buildIdentityLogoutUrl } from '@/lib/anclora-identity/logoutUrl'
import { clearAncloraIdentityDataLabSession, getAncloraIdentityDataLabSession } from '@/lib/anclora-identity/session'

export async function POST(request: Request) {
  // End the central Identity session too (RP-initiated logout), otherwise the next visit signs the person in again.
  const hadIdentitySession = Boolean(await getAncloraIdentityDataLabSession())
  const target = hadIdentitySession ? buildIdentityLogoutUrl(getAncloraIdentityConfig()) : new URL('/login', request.url).toString()
  await clearAncloraIdentityDataLabSession()
  await clearDataLabSession()
  return NextResponse.redirect(target, 303)
}
