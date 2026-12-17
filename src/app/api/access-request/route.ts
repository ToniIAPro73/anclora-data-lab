import { NextResponse } from 'next/server'
import { randomUUID } from 'node:crypto'
import {
  buildDataLabAccessIntakePayload,
  forwardDataLabAccessToNexus,
} from '@/lib/nexus-intake-forward'
import { isDataLabQaApplicant } from '@/lib/qaAccessRequest'

export async function POST(request: Request) {
  let payload: {
    fullName?: string
    organization?: string
    email?: string
    profileLabel?: string
    intendedUse?: string
    requestedLocale?: string
    submissionSource?: string
    requestId?: string
  }

  try {
    payload = (await request.json()) as typeof payload
  } catch {
    return NextResponse.json({ error: 'JSON no válido.' }, { status: 400 })
  }

  const fullName = payload.fullName?.trim() || ''
  const email = payload.email?.trim().toLowerCase() || ''
  const intendedUse = payload.intendedUse?.trim() || ''
  if (!fullName || !email || !intendedUse) {
    return NextResponse.json({ error: 'Debes completar nombre, email e intención de uso.' }, { status: 400 })
  }

  try {
    // Keep real applicants on the existing intake path; only the configured
    // synthetic QA address is routed into Nexus's isolated QA organization.
    const qaRequestScope = isDataLabQaApplicant(email)
    if (qaRequestScope) {
      const requestId = payload.requestId?.trim() || randomUUID()
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)) {
        return NextResponse.json({ error: 'Identificador de reintento no válido.' }, { status: 400 })
      }
      const nexusBaseUrl = process.env.NEXUS_BASE_URL
      const nexusApiKey = process.env.NEXUS_QA_DATA_LAB_WEBHOOK_SECRET
      if (!nexusBaseUrl || !nexusApiKey) {
        return NextResponse.json({ error: 'Solicitud QA no disponible: configuración aislada incompleta.' }, { status: 503 })
      }
      const nexusPayload = buildDataLabAccessIntakePayload({
        requestId,
        fullName,
        email,
        organization: payload.organization,
        intendedUse,
        profileLabel: payload.profileLabel,
        requestedLocale: payload.requestedLocale?.trim() || 'es',
      })
      const nexusResult = await forwardDataLabAccessToNexus(nexusPayload, {
        nexusBaseUrl,
        nexusApiKey,
        requestId,
        endpointPath: '/api/internal/webhooks/data-lab-qa-access',
      })
      if (!nexusResult.ok) {
        return NextResponse.json(
          { error: 'No se pudo enviar la solicitud QA a Nexus. Puedes reintentar con el mismo identificador.', requestId },
          { status: 502 },
        )
      }
      return NextResponse.json({ ok: true, id: nexusResult.nexusRequestId ?? requestId, nexusRequestId: nexusResult.nexusRequestId, requestId })
    }

    const requestId = payload.requestId?.trim() || randomUUID()
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)) {
      return NextResponse.json({ error: 'Identificador de reintento no válido.' }, { status: 400 })
    }

    const nexusPayload = buildDataLabAccessIntakePayload({
      requestId,
      fullName,
      email,
      organization: payload.organization?.trim() || null,
      intendedUse,
      profileLabel: payload.profileLabel?.trim() || null,
      requestedLocale: payload.requestedLocale?.trim() || 'es',
    })
    const nexusResult = await forwardDataLabAccessToNexus(nexusPayload, {
      nexusBaseUrl: process.env.NEXUS_BASE_URL,
      nexusApiKey: process.env.DATA_LAB_WEBHOOK_SECRET,
      requestId,
    })

    if (!nexusResult.ok) {
      return NextResponse.json(
        {
          error: 'No se pudo enviar la solicitud a Nexus. Reintenta el envío con el mismo formulario; no se creará otra solicitud.',
          requestId,
        },
        { status: 502 },
      )
    }

    return NextResponse.json({ ok: true, id: nexusResult.nexusRequestId ?? requestId, nexusRequestId: nexusResult.nexusRequestId, requestId })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'No se ha podido registrar la solicitud.' },
      { status: 500 }
    )
  }
}
