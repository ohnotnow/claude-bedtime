import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

import { isLate, toMinutes } from './register'

const at = (hours: number, minutes = 0) =>
  new Date(2026, 11, 2, hours, minutes).getTime()

// Stands in for the person answering the dialog; counts how often it opened.
function answering(
  on: On,
  answer: string,
  variables: Record<string, string> = {},
) {
  mock.env(on, variables)
  const asked = { count: 0 }
  on('tool.call', { tool: 'AskUserQuestion' }, (_, e) => {
    asked.count += 1
    const question = e.questions[0]?.question ?? ''
    return { result: { questions: e.questions, answers: { [question]: answer } } }
  })
  on('prompt.submit', (_, e) => ({ text: e.text }))
  return asked
}

test('times parse, with a fallback for nonsense', () => {
  expect(toMinutes('20:00', '06:00')).toBe(1200)
  expect(toMinutes(' 7:30 ', '06:00')).toBe(450)
  expect(toMinutes('25:00', '06:00')).toBe(360)
  expect(toMinutes(undefined, '20:00')).toBe(1200)
})

test('late spans midnight', () => {
  expect(isLate(toMinutes('21:00', ''), 1200, 360)).toBe(true)
  expect(isLate(toMinutes('01:30', ''), 1200, 360)).toBe(true)
  expect(isLate(toMinutes('06:00', ''), 1200, 360)).toBe(false)
  expect(isLate(toMinutes('19:59', ''), 1200, 360)).toBe(false)
})

test('a daytime message goes straight through', async ($, on) => {
  mock.clock(on, { now: at(14) })
  const asked = answering(on, 'Yes')

  const result = await $.prompt.submit({ text: 'hello', origin: { kind: 'composer' } } as never)

  expect(result.text).toBe('hello')
  expect(asked.count).toBe(0)
})

test('a late "No" keeps the message back', async ($, on) => {
  mock.clock(on, { now: at(21) })
  answering(on, 'No')

  const result = await $.prompt.submit({ text: 'one more fix', origin: { kind: 'composer' } } as never)

  expect(result.drop).toBe("It's late")
})

test('a late "Yes" is left alone for 30 minutes, then asked again', async ($, on) => {
  const clock = mock.clock(on, { now: at(21) })
  const asked = answering(on, 'Yes')
  const send = () => $.prompt.submit({ text: 'go', origin: { kind: 'composer' } } as never)

  await send()
  await clock.advance(29 * 60 * 1000)
  await send()
  expect(asked.count).toBe(1)

  await clock.advance(2 * 60 * 1000)
  await send()
  expect(asked.count).toBe(2)
})

test('CLAUDE_BEDTIME moves the window', async ($, on) => {
  mock.clock(on, { now: at(21) })
  const asked = answering(on, 'Yes', { CLAUDE_BEDTIME: '23:00' })

  await $.prompt.submit({ text: 'go', origin: { kind: 'composer' } } as never)

  expect(asked.count).toBe(0)
})
