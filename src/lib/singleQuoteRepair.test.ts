import { describe, expect, it } from 'vitest'
import { repairSingleQuotes } from './singleQuoteRepair'

describe('single quote repair', () => {
  it('converts nested keys and values without changing types', () => {
    expect(JSON.parse(repairSingleQuotes("{'items': ['Ada', 1, true, null, {'ok': false}]}")))
      .toEqual({ items: ['Ada', 1, true, null, { ok: false }] })
  })
  it('preserves apostrophes inside existing JSON strings', () => {
    const input = `{"message":"It's fine", "quote":"He said \\"hi\\""}`
    expect(repairSingleQuotes(input)).toBe(input)
  })
  it('handles escaped apostrophes, embedded double quotes, slashes and unicode', () => {
    const input = String.raw`{'text': 'It\'s "fine"', 'path': 'C:\\tmp', 'unicode': '\u0041'}`
    expect(JSON.parse(repairSingleQuotes(input))).toEqual({ text: 'It\'s "fine"', path: 'C:\\tmp', unicode: 'A' })
  })
  it.each(["{'a': 'unclosed}", "{'a': 1,}", "{'a': undefined}", "{'a': 'it's bad'}", "{'a': '\\x41'}", "{'a': 1 // comment\n}"])
    ('rejects ambiguous or otherwise invalid input: %s', input => {
      expect(() => repairSingleQuotes(input)).toThrow()
    })
  it('keeps already valid JSON byte for byte', () => {
    const source = '{ "value": 9007199254740993, "other": 1e3 }'
    expect(repairSingleQuotes(source)).toBe(source)
    expect(repairSingleQuotes("{'value': 9007199254740993}")).toBe('{"value": 9007199254740993}')
  })
})
