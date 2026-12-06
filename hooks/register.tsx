import type { Register, SessionRateLimit } from 'claude-code'

type Reading = { limits: SessionRateLimit[]; context?: number }

// Labels per language; pick one with the "language" option (config menu). Fallback: en.
const LABELS = {
  it: { context: 'Contesto', week: 'Settimana', session: 'Sessione' },
  en: { context: 'Context', week: 'Week', session: 'Session' },
  es: { context: 'Contexto', week: 'Semana', session: 'Sesión' },
  fr: { context: 'Contexte', week: 'Semaine', session: 'Session' },
  de: { context: 'Kontext', week: 'Woche', session: 'Sitzung' },
} as const

type Language = keyof typeof LABELS

// "Context 17% | Week 11% · Session 50%"; missing readings are left out.
const line = (t: (typeof LABELS)[Language], { limits, context }: Reading) => {
  const f = (label: string, n?: number) => (typeof n === 'number' ? `${label} ${Math.round(n)}%` : '')
  const left = [f(t.context, context), f(t.week, limits.find(l => l.kind === 'seven_day')?.percentUsed)]
    .filter(Boolean)
    .join(' | ')
  const right = f(t.session, limits.find(l => l.kind === 'five_hour')?.percentUsed)

  return [left, right].filter(Boolean).join(' · ') || undefined
}

export const register: Register = (on, options) => {
  const language = String(options?.language ?? 'it')
  const t = LABELS[(language in LABELS ? language : 'en') as Language]

  // At session start show the last known readings (the API sends them only after the first reply).
  on('session.start', async ($, e, next) => {
    const u = await $.session.usage()
    const saved = (await $.store.get('last')) as Reading | undefined
    const fresh: Reading = { limits: u.rateLimits, context: u.context.percent }
    $.ui.status(line(t, u.rateLimits.length > 0 ? fresh : (saved ?? fresh)))

    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    const r: Reading = { limits: e.rateLimits, context: e.context.percent }
    $.ui.status(line(t, r))

    if (r.limits.length > 0) {
      await $.store.set('last', r)
    }

    return next(e)
  })
}
