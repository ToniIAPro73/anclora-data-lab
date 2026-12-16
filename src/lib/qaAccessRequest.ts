export function isDataLabQaApplicant(email: string, env: Record<string, string | undefined> = process.env): boolean {
  const configuredEmail = env.DATA_LAB_QA_APPLICANT_EMAIL?.trim().toLowerCase()
  return env.DATA_LAB_ACCESS_REQUEST_SCOPE === 'qa'
    && Boolean(configuredEmail)
    && email.trim().toLowerCase() === configuredEmail
}
