import { cookies } from 'next/headers'
import Image from 'next/image'
import Link from 'next/link'
import { ShieldCheck } from 'lucide-react'
import { redirect } from 'next/navigation'
import { DATALAB_BRAND } from '@/lib/datalab-brand'
import { StatusFlag } from '@/components/datalab/StatusFlag'
import { DataLabLoginForm } from '@/components/datalab/DataLabLoginForm'
import { DataLabUiToggles } from '@/components/datalab/DataLabUiToggles'
import { getDataLabSession } from '@/lib/datalab-auth'
import { DATALAB_LOCALE_COOKIE, getDefaultTheme, resolveDataLabLocale } from '@/lib/datalab-ui'
import { getDataLabLoginPath } from '@/lib/anclora-identity/loginRouting'
import { isAncloraIdentityEnabled } from '@/lib/anclora-identity/env'

type PageProps = {
  searchParams: Promise<{ email?: string | string[]; identity_error?: string | string[] }>
}

export default async function LoginPage({ searchParams }: PageProps) {
  const session = await getDataLabSession()
  if (session) redirect('/workspace')
  const params = await searchParams
  const identityUnavailable = params.identity_error === 'unavailable'
  const identityMembershipRequired = params.identity_error === 'membership_required'
  const identityExchangeFailed = params.identity_error === 'exchange'
  const identityRetryRequired = params.identity_error === 'retry'

  const cookieStore = await cookies()
  const defaultLocale = resolveDataLabLocale(cookieStore.get(DATALAB_LOCALE_COOKIE)?.value)
  const defaultTheme = getDefaultTheme()
  const emailParam = params.email
  const prefillEmail = Array.isArray(emailParam) ? emailParam[0] || '' : emailParam || ''

  if (isAncloraIdentityEnabled() || identityUnavailable || identityMembershipRequired || identityExchangeFailed || identityRetryRequired) {
    const retryRequired = identityUnavailable || identityExchangeFailed || identityRetryRequired
    const hasIdentityError = identityUnavailable || identityMembershipRequired || identityExchangeFailed || identityRetryRequired
    const errorTitle = identityUnavailable
      ? defaultLocale === 'en' ? 'Access is temporarily unavailable.' : defaultLocale === 'de' ? 'Der Zugang ist vorübergehend nicht verfügbar.' : 'El acceso no está disponible ahora.'
      : identityMembershipRequired
        ? defaultLocale === 'en' ? 'Access is not active yet.' : defaultLocale === 'de' ? 'Der Zugang ist noch nicht freigeschaltet.' : 'Tu acceso aún no está aprobado.'
        : identityExchangeFailed
          ? defaultLocale === 'en' ? 'Sign-in could not be completed.' : defaultLocale === 'de' ? 'Die Anmeldung konnte nicht abgeschlossen werden.' : 'No se pudo completar el acceso.'
          : defaultLocale === 'en' ? 'Sign in again to continue.' : defaultLocale === 'de' ? 'Melde dich erneut an, um fortzufahren.' : 'Inicia sesión de nuevo para continuar.'
    const errorCopy = identityMembershipRequired
      ? defaultLocale === 'en' ? 'Your account is signed in, but Data Lab still requires approval and an active membership.' : defaultLocale === 'de' ? 'Dein Konto ist angemeldet, aber Data Lab erfordert weiterhin eine Freigabe und aktive Mitgliedschaft.' : 'Has iniciado sesión, pero Data Lab requiere aprobación y una membresía activa.'
      : retryRequired
        ? defaultLocale === 'en' ? 'Try the secure sign-in again in a moment.' : defaultLocale === 'de' ? 'Versuche die sichere Anmeldung gleich erneut.' : 'Vuelve a intentarlo en unos segundos.'
        : defaultLocale === 'en' ? 'Sign in with Anclora Identity. Data Lab access requires approval and an active membership.' : defaultLocale === 'de' ? 'Melde dich mit Anclora Identity an. Für Data Lab sind eine Freigabe und eine aktive Mitgliedschaft erforderlich.' : 'Inicia sesión con Anclora Identity. El acceso a Data Lab requiere aprobación y membresía activas.'
    const actionHref = identityMembershipRequired ? '/#request-access' : '/api/auth/anclora-identity/login'
    const actionLabel = identityMembershipRequired
      ? defaultLocale === 'en' ? 'Request Data Lab access' : defaultLocale === 'de' ? 'Data-Lab-Zugang anfragen' : 'Solicitar acceso a Data Lab'
      : defaultLocale === 'en' ? (retryRequired ? 'Retry sign-in' : 'Continue with Anclora Identity') : defaultLocale === 'de' ? (retryRequired ? 'Erneut anmelden' : 'Mit Anclora Identity fortfahren') : (retryRequired ? 'Volver a intentarlo' : 'Continuar con Anclora Identity')

    return (
      <main className="datalab-login-page datalab-identity-entry">
        <div className="datalab-identity-glow" aria-hidden="true"><span /><span /><span /></div>
        <div className="datalab-identity-controls">
          <DataLabUiToggles defaultLocale={defaultLocale} defaultTheme={defaultTheme} compact />
        </div>
        <article className="datalab-login-card datalab-identity-card">
          <Image src={DATALAB_BRAND.logoPath} alt="" width={50} height={50} priority className="datalab-identity-logo" />
          <div className="datalab-identity-divider" aria-hidden="true" />
          <h1 className="datalab-identity-name">{DATALAB_BRAND.name}</h1>
          <div className="datalab-identity-content">
            <div className="ac-status-flag-anchor">
              <Link className="datalab-button datalab-button-link datalab-identity-action" href={actionHref}>
                <ShieldCheck size={20} aria-hidden="true" />
                {actionLabel}
              </Link>
              {hasIdentityError ? <StatusFlag testId="identity-flag" tone={identityMembershipRequired ? 'info' : 'warning'} title={defaultLocale === 'en' ? 'Anclora Identity notice' : defaultLocale === 'de' ? 'Hinweis von Anclora Identity' : 'Aviso de Anclora Identity'} message={`${errorTitle} ${errorCopy}`} /> : null}
            </div>
            <p className="mt-2 text-center">
              <Link
                href="/api/auth/anclora-identity/login?prompt=login"
                data-testid="anclora-identity-switch-link"
                className="text-xs underline opacity-80 hover:opacity-100"
              >
                {defaultLocale === 'en' ? 'Switch Anclora Identity account' : defaultLocale === 'de' ? 'Anclora-Identity-Konto wechseln' : 'Cambiar cuenta de Anclora Identity'}
              </Link>
            </p>
            <nav className="datalab-access-help" aria-label={defaultLocale === 'en' ? 'Access help' : defaultLocale === 'de' ? 'Zugangshilfe' : 'Ayuda de acceso'}>
              <p>
                {defaultLocale === 'en' ? 'Access requires approval. ' : defaultLocale === 'de' ? 'Der Zugang erfordert eine Freigabe. ' : 'El acceso requiere aprobación. '}
                <Link href="/#request-access">{defaultLocale === 'en' ? 'Request access' : defaultLocale === 'de' ? 'Zugang anfragen' : 'Solicitar acceso'}</Link>
              </p>
              <p>
                <a href={`https://anclora-identity.anclora.com/password/recover?client_id=data-lab&ui_locales=${defaultLocale}`}>{defaultLocale === 'en' ? 'Forgot your password?' : defaultLocale === 'de' ? 'Passwort vergessen?' : '¿Olvidaste tu contraseña?'}</a>
              </p>
            </nav>
          </div>
        </article>
      </main>
    )
  }

  return (
    <main className="datalab-login-page">
      <div className="datalab-noise" />
      <section className="datalab-login-shell">
        <article className="datalab-login-card">
          <div className="datalab-brand">
            <div className="datalab-brand-mark">
              <Image src={DATALAB_BRAND.logoPath} alt={DATALAB_BRAND.name} width={44} height={44} className="datalab-brand-logo" />
            </div>
            <div className="datalab-brand-copy">
              <p>{DATALAB_BRAND.name}</p>
              <span>Plataforma de inteligencia y activos analíticos de Anclora Private Estates.</span>
            </div>
          </div>
          <p className="datalab-eyebrow" style={{ marginTop: 28 }}>Acceso privado</p>
          <h1>Entrar en la sala analítica.</h1>
          <p className="datalab-lead">
            Este acceso está reservado a equipo interno, partners autorizados y perfiles de capital con visibilidad
            selectiva sobre señales, documentos y entregables premium.
          </p>
          <p className="datalab-copy">
            La experiencia está diseñada para mantener continuidad con Anclora Private Estates, pero con una cadencia más
            institucional, reservada y operativa.
          </p>
        </article>

        <article className="datalab-login-card">
          <div className="datalab-login-toggle-row">
          <DataLabUiToggles defaultLocale={defaultLocale} defaultTheme={defaultTheme} compact />
          </div>
          {identityUnavailable ? (
            <>
              <p className="datalab-eyebrow">Anclora Identity</p>
              <h1>El acceso no está disponible ahora.</h1>
              <p className="datalab-copy" role="alert">
                No se pudo conectar con Anclora Identity. Espera un momento y vuelve a intentarlo.
              </p>
              <a className="datalab-button datalab-button-link" href="/api/auth/anclora-identity/login">Reintentar inicio de sesión</a>
            </>
          ) : identityMembershipRequired ? (
            <>
              <p className="datalab-eyebrow">Acceso privado</p>
              <h1>Tu acceso aún no está aprobado.</h1>
              <p className="datalab-copy" role="status">
                Has iniciado sesión, pero tu cuenta todavía no tiene acceso a Data Lab. Solicita acceso y te avisaremos cuando esté habilitado.
              </p>
              <Link className="datalab-button datalab-button-link" href="/#request-access">Solicitar acceso a Data Lab</Link>
            </>
          ) : identityExchangeFailed ? (
            <>
              <p className="datalab-eyebrow">Anclora Identity</p>
              <h1>No se pudo completar el acceso.</h1>
              <p className="datalab-copy" role="alert">
                Ha ocurrido un problema temporal al conectar con Data Lab. Vuelve a intentarlo en unos segundos.
              </p>
              <a className="datalab-button datalab-button-link" href="/api/auth/anclora-identity/login">Volver a intentarlo</a>
            </>
          ) : identityRetryRequired ? (
            <>
              <p className="datalab-eyebrow">Anclora Identity</p>
              <h1>Vuelve a iniciar sesión.</h1>
              <p className="datalab-copy" role="alert">
                No hemos podido confirmar tu sesión segura. Inicia sesión de nuevo para continuar.
              </p>
              <a className="datalab-button datalab-button-link" href="/api/auth/anclora-identity/login">Iniciar sesión de nuevo</a>
            </>
          ) : isAncloraIdentityEnabled() ? (
            <>
              <p className="datalab-eyebrow">Anclora Identity</p>
              <h1>{defaultLocale === 'en' ? 'Access Data Lab.' : defaultLocale === 'de' ? 'Data Lab öffnen.' : 'Accede a Data Lab.'}</h1>
              <p className="datalab-copy">
                {defaultLocale === 'en'
                  ? 'Sign in with Anclora Identity. Data Lab access requires approval and an active membership.'
                  : defaultLocale === 'de'
                    ? 'Melde dich mit Anclora Identity an. Für Data Lab sind eine Freigabe und eine aktive Mitgliedschaft erforderlich.'
                    : 'Inicia sesión con Anclora Identity. El acceso a Data Lab requiere aprobación y membresía activas.'}
              </p>
              <a className="datalab-button datalab-button-link" href={getDataLabLoginPath(true)}>
                {defaultLocale === 'en' ? 'Continue with Anclora Identity' : defaultLocale === 'de' ? 'Mit Anclora Identity fortfahren' : 'Continuar con Anclora Identity'}
              </a>
            </>
          ) : (
            <>
              <p className="datalab-eyebrow">Credenciales</p>
              <h1>Abrir workspace.</h1>
              <p className="datalab-copy">
                Este acceso está reservado a usuarios ya aprobados. Entra con el email autorizado y la contraseña asociada a
                tu cuenta de Data Lab para abrir directamente el workspace analítico.
              </p>
              <DataLabLoginForm prefillEmail={prefillEmail} />
            </>
          )}
        </article>
      </section>
    </main>
  )
}
