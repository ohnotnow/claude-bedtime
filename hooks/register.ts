import type { Register } from 'claude-code'

const DEFAULT_BEDTIME = '20:00'
const DEFAULT_WAKEUP = '06:00'
const ASK_AGAIN_AFTER_MS = 30 * 60 * 1000

// "HH:MM" to minutes past midnight, or the fallback when it doesn't parse.
export function toMinutes(value: string | undefined, fallback: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec((value ?? '').trim())
  if (match) {
    const hours = Number(match[1])
    const minutes = Number(match[2])
    if (hours < 24 && minutes < 60) {
      return hours * 60 + minutes
    }
  }

  return toMinutes(fallback, '00:00')
}

// True when `now` falls between bedtime and wakeup, including across midnight.
export function isLate(now: number, bedtime: number, wakeup: number): boolean {
  if (bedtime > wakeup) {
    return now >= bedtime || now < wakeup
  }

  return now >= bedtime && now < wakeup
}

export const register: Register = on => {
  let lastSaidYesAt = 0

  on('prompt.submit', async ($, e, next) => {
    if (e.origin.kind !== 'composer' || e.isMeta) {
      return next(e)
    }

    const nowMs = await $.clock.now()
    if (nowMs - lastSaidYesAt < ASK_AGAIN_AFTER_MS) {
      return next(e)
    }

    const bedtime = toMinutes(await $.env.get('CLAUDE_BEDTIME'), DEFAULT_BEDTIME)
    const wakeup = toMinutes(await $.env.get('CLAUDE_WAKEUP'), DEFAULT_WAKEUP)
    const clock = new Date(nowMs)
    if (!isLate(clock.getHours() * 60 + clock.getMinutes(), bedtime, wakeup)) {
      return next(e)
    }

    // Escape (a rejected ask) counts as "No": the message stays unsent.
    const answer = await $.ui
      .ask('Are you sure you should be working this late?', ['Yes', 'No'])
      .catch(() => 'No')

    if (answer === 'Yes') {
      lastSaidYesAt = nowMs
      return next(e)
    }

    // The engine puts a dropped prompt back in the box by itself.
    $.ui.toast('Good call. Night night 🌙')

    return { drop: "It's late" }
  })
}
