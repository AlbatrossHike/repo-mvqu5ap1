import { describe, expect, it } from 'vitest'
import { json } from '../../packages/send/src/json'

describe('json(res)(body) - unit tests', () => {
  function createMockRes() {
    const headers: Record<string, string> = {}
    const removed: string[] = []
    let body: any
    return {
      setHeader(name: string, value: string) {
        headers[name] = value
      },
      removeHeader(name: string) {
        removed.push(name)
        delete headers[name]
      },
      end(data?: any, ..._args: any[]) {
        body = data
      },
      getHeaders: () => headers,
      getRemoved: () => removed,
      getBody: () => body
    }
  }

  it('should set Content-Type to application/json', () => {
    const res = createMockRes()
    json(res)({ hello: 'world' })
    expect(res.getHeaders()['Content-Type']).toBe('application/json')
  })

  it('should stringify objects', () => {
    const res = createMockRes()
    json(res)({ a: 1 })
    expect(res.getBody()).toBe(JSON.stringify({ a: 1 }, null, 2))
  })

  it('should stringify arrays', () => {
    const res = createMockRes()
    json(res)([1, 2, 3])
    expect(res.getBody()).toBe(JSON.stringify([1, 2, 3], null, 2))
  })

  it('should stringify numbers', () => {
    const res = createMockRes()
    json(res)(42)
    expect(res.getBody()).toBe(JSON.stringify(42, null, 2))
  })

  it('should stringify booleans', () => {
    const res = createMockRes()
    json(res)(true)
    expect(res.getBody()).toBe(JSON.stringify(true, null, 2))
  })

  it('should send string body as-is', () => {
    const res = createMockRes()
    json(res)('already stringified')
    expect(res.getBody()).toBe('already stringified')
  })

  it('should remove Content-Length and Transfer-Encoding for null', () => {
    const res = createMockRes()
    json(res)(null)
    expect(res.getRemoved()).toContain('Content-Length')
    expect(res.getRemoved()).toContain('Transfer-Encoding')
    expect(res.getBody()).toBe(null)
  })

  it('should remove Content-Length and Transfer-Encoding for undefined', () => {
    const res = createMockRes()
    json(res)(undefined)
    expect(res.getRemoved()).toContain('Content-Length')
    expect(res.getRemoved()).toContain('Transfer-Encoding')
  })

  it('should return the response object', () => {
    const res = createMockRes()
    const result = json(res)({ test: true })
    expect(result).toBe(res)
  })
})
