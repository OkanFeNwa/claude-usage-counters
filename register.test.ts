import { expect, test } from 'claude-code/testing'

const usage = {
  startedAt: 0,
  context: { window: 200000, percent: 22 },
  rateLimits: [
    { kind: 'five_hour', percentUsed: 10 },
    { kind: 'seven_day', percentUsed: 50 },
  ],
}

for (const [language, text] of [
  ['it', 'Contesto 22% | Settimana 50% · Sessione 10%'],
  ['en', 'Context 22% | Week 50% · Session 10%'],
  ['de', 'Kontext 22% | Woche 50% · Sitzung 10%'],
] as const) {
  test(`status line in ${language}`, { options: { language } }, async ($, on) => {
    let shown: string | undefined
    on('session.usage', () => ({ value: usage }))
    on('store.get', () => ({ value: undefined }))
    on('session.start', (_, e) => ({ cwd: e.cwd }))
    on('ui.status', (_, e) => {
      shown = (e as { text?: string }).text
      return { value: undefined }
    })

    await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
    expect(shown).toBe(text)
  })
}
