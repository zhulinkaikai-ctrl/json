/** Convert quoted tokens only; never evaluate JavaScript or return partial repairs. */
export function repairSingleQuotes(source: string): string {
  let output = ''
  for (let i = 0; i < source.length; i++) {
    const quote = source[i]
    if (quote !== '"' && quote !== "'") {
      output += quote
      continue
    }
    output += '"'
    let closed = false
    while (++i < source.length) {
      const char = source[i]
      if (char === quote) {
        output += '"'
        closed = true
        break
      }
      if (char === '\\') {
        const next = source[++i]
        if (next === undefined) throw new Error('Unfinished escape. Input was kept unchanged.')
        output += quote === "'" && next === "'" ? "'" : '\\' + next
      } else {
        output += quote === "'" && char === '"' ? '\\"' : char
      }
    }
    if (!closed) throw new Error('Unclosed string. Input was kept unchanged.')
  }
  JSON.parse(output)
  return output
}
