import type { Register, SessionRateLimit } from 'claude-code'

type Reading = { limits: SessionRateLimit[]; context?: number }

// "Contesto 17% | Settimana 11% · Sessione 50%"; missing readings are left out.
const line = ({ limits, context }: Reading) => {
  const f = (label: string, n?: number) => (typeof n === 'number' ? `${label} ${Math.round(n)}%` : '')
  const left = [f('Contesto', context), f('Settimana', limits.find(l => l.kind === 'seven_day')?.percentUsed)]
    .filter(Boolean)
    .join(' | ')
  const right = f('Sessione', limits.find(l => l.kind === 'five_hour')?.percentUsed)

  return [left, right].filter(Boolean).join(' · ') || undefined
}

export const register: Register = on => {
  // At session start show the last known readings (the API sends them only after the first reply).
  on('session.start', async ($, e, next) => {
    const u = await $.session.usage()
    const saved = (await $.store.get('last')) as Reading | undefined
    const fresh: Reading = { limits: u.rateLimits, context: u.context.percent }
    $.ui.status(line(u.rateLimits.length > 0 ? fresh : (saved ?? fresh)))

    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    const r: Reading = { limits: e.rateLimits, context: e.context.percent }
    $.ui.status(line(r))

    if (r.limits.length > 0) {
      await $.store.set('last', r)
    }

    return next(e)
  })
}
