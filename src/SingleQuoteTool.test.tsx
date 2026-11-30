// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it } from 'vitest'
import SingleQuoteTool from './SingleQuoteTool'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

it('repairs the example in place, validates it, and restores the original on undo', () => {
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  const button = (text: string) => [...host.querySelectorAll('button')].find(node => node.textContent === text)!
  act(() => root.render(<SingleQuoteTool />))
  act(() => button('Load example').click())
  const input = host.querySelector('textarea')!
  const original = input.value
  expect(host.textContent).toContain('Line 2, column 3')
  act(() => button('Show error in input').click())
  expect(document.activeElement).toBe(input)
  expect(input.selectionStart).toBe(4)
  act(() => button('Fix single quotes').click())
  expect(JSON.parse(input.value)).toEqual({ name: 'Ada', message: 'JSON needs double quotes' })
  expect(host.textContent).toContain('Valid JSON — validation passed.')
  act(() => button('Undo repair').click())
  expect(input.value).toBe(original)
  act(() => button('Clear').click())
  expect(input.value).toBe('')
  act(() => root.unmount())
  host.remove()
})
