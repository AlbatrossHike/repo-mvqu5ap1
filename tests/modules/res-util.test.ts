import { describe, expect, it } from 'vitest'
import { acceptParams, escapeHTML, normalizeType, normalizeTypes } from '../../packages/res/src/util'

describe('acceptParams(str, index)', () => {
  it('should parse a simple media type', () => {
    const result = acceptParams('text/html')
    expect(result.value).toBe('text/html')
    expect(result.quality).toBe(1)
    expect(result.params).toEqual({})
  })
  it('should parse quality parameter', () => {
    const result = acceptParams('text/html; q=0.5')
    expect(result.value).toBe('text/html')
    expect(result.quality).toBe(0.5)
  })
  it('should parse additional parameters', () => {
    const result = acceptParams('text/html; charset=utf-8; level=1')
    expect(result.value).toBe('text/html')
    expect(result.quality).toBe(1)
    expect(result.params).toEqual({ charset: 'utf-8', level: '1' })
  })
  it('should track original index', () => {
    const result = acceptParams('text/html', 3)
    expect(result.originalIndex).toBe(3)
  })
  it('should handle quality with additional params', () => {
    const result = acceptParams('text/html; q=0.8; charset=utf-8')
    expect(result.value).toBe('text/html')
    expect(result.quality).toBe(0.8)
    expect(result.params).toEqual({ charset: 'utf-8' })
  })
})

describe('normalizeType(type)', () => {
  it('should pass through types with slash as-is with acceptParams', () => {
    const result = normalizeType('text/html')
    expect(result.value).toBe('text/html')
    expect(result.params).toEqual({})
  })
  it('should look up mime type for extensions', () => {
    const result = normalizeType('json')
    expect(result.value).toBe('application/json')
    expect(result.params).toEqual({})
  })
  it('should look up mime type for html', () => {
    const result = normalizeType('html')
    expect(result.value).toBe('text/html')
  })
  it('should handle type with parameters', () => {
    const result = normalizeType('text/html; q=0.9')
    expect(result.value).toBe('text/html')
    expect(result.quality).toBe(0.9)
  })
})

describe('normalizeTypes(types)', () => {
  it('should normalize an array of types', () => {
    const result = normalizeTypes(['html', 'json', 'text/plain'])
    expect(result).toHaveLength(3)
    expect(result[0].value).toBe('text/html')
    expect(result[1].value).toBe('application/json')
    expect(result[2].value).toBe('text/plain')
  })
  it('should return empty array for empty input', () => {
    expect(normalizeTypes([])).toEqual([])
  })
})

describe('escapeHTML(str)', () => {
  it('should escape double quotes', () => {
    expect(escapeHTML('say "hello"')).toBe('say &quot;hello&quot;')
  })
  it('should escape ampersand', () => {
    expect(escapeHTML('foo & bar')).toBe('foo &amp; bar')
  })
  it('should escape single quotes', () => {
    expect(escapeHTML("it's")).toBe('it&#39;s')
  })
  it('should escape less-than', () => {
    expect(escapeHTML('<script>')).toBe('&lt;script&gt;')
  })
  it('should escape greater-than', () => {
    expect(escapeHTML('1 > 0')).toBe('1 &gt; 0')
  })
  it('should return the same string if no special characters', () => {
    expect(escapeHTML('hello world')).toBe('hello world')
  })
  it('should handle empty string', () => {
    expect(escapeHTML('')).toBe('')
  })
  it('should escape all special characters together', () => {
    expect(escapeHTML('<a href="url?x=1&y=2">it\'s</a>')).toBe(
      '&lt;a href=&quot;url?x=1&amp;y=2&quot;&gt;it&#39;s&lt;/a&gt;'
    )
  })
  it('should handle strings with special chars only at the end', () => {
    expect(escapeHTML('hello<')).toBe('hello&lt;')
  })
  it('should handle strings with special chars only at the start', () => {
    expect(escapeHTML('&hello')).toBe('&amp;hello')
  })
})
