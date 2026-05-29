import { Stats } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { createETag, setCharset } from '../../packages/send/src/utils'

describe('createETag(body, encoding)', () => {
  it('should create a weak ETag for a string body', () => {
    const etag = createETag('hello world', 'utf8')
    expect(etag).toMatch(/^W\/"/)
  })

  it('should create a weak ETag for a Buffer body', () => {
    const etag = createETag(Buffer.from('hello world'), 'utf8')
    expect(etag).toMatch(/^W\/"/)
  })

  it('should create a weak ETag for a Stats object', () => {
    const stats = new Stats()
    stats.size = 1024
    stats.mtime = new Date('2023-01-01')
    const etag = createETag(stats, 'utf8')
    expect(etag).toMatch(/^W\/"/)
  })

  it('should produce different ETags for different content', () => {
    const etag1 = createETag('hello', 'utf8')
    const etag2 = createETag('world', 'utf8')
    expect(etag1).not.toBe(etag2)
  })

  it('should produce the same ETag for the same content', () => {
    const etag1 = createETag('hello', 'utf8')
    const etag2 = createETag('hello', 'utf8')
    expect(etag1).toBe(etag2)
  })
})

describe('setCharset(type, charset)', () => {
  it('should set charset on a content type', () => {
    const result = setCharset('text/html', 'utf-8')
    expect(result).toBe('text/html; charset=utf-8')
  })

  it('should override existing charset', () => {
    const result = setCharset('text/html; charset=iso-8859-1', 'utf-8')
    expect(result).toBe('text/html; charset=utf-8')
  })

  it('should work with application types', () => {
    const result = setCharset('application/json', 'utf-8')
    expect(result).toBe('application/json; charset=utf-8')
  })
})
