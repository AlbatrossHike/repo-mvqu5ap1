import { describe, expect, it } from 'vitest'
import { sendStatus } from '../../packages/send/src/sendStatus'
import { status } from '../../packages/send/src/status'

describe('status(res)(code) - unit tests', () => {
  function createMockRes() {
    return { statusCode: 200 }
  }

  it('should set the status code', () => {
    const res = createMockRes()
    status(res)(404)
    expect(res.statusCode).toBe(404)
  })

  it('should return the response object', () => {
    const res = createMockRes()
    const result = status(res)(200)
    expect(result).toBe(res)
  })

  it('should handle non-standard status codes', () => {
    const res = createMockRes()
    status(res)(999)
    expect(res.statusCode).toBe(999)
  })
})

describe('sendStatus(req, res)(code) - unit tests', () => {
  function createMockReqRes() {
    const headers: Record<string, string> = {}
    let body: any
    const req = { method: 'GET' } as { method: string; fresh?: boolean }
    const res = {
      statusCode: 200,
      setHeader(name: string, value: string) {
        headers[name] = value
      },
      removeHeader(name: string) {
        delete headers[name]
      },
      getHeader(name: string) {
        return headers[name]
      },
      end(data?: any, ..._args: any[]) {
        body = data
      }
    }
    return { req, res, getHeaders: () => headers, getBody: () => body }
  }

  it('should set status code and send status text', () => {
    const { req, res, getBody } = createMockReqRes()
    sendStatus(req, res)(200)
    expect(res.statusCode).toBe(200)
    expect(getBody()).toBe('OK')
  })

  it('should handle 404 Not Found', () => {
    const { req, res, getBody } = createMockReqRes()
    sendStatus(req, res)(404)
    expect(res.statusCode).toBe(404)
    expect(getBody()).toBe('Not Found')
  })

  it('should handle 500 Internal Server Error', () => {
    const { req, res, getBody } = createMockReqRes()
    sendStatus(req, res)(500)
    expect(res.statusCode).toBe(500)
    expect(getBody()).toBe('Internal Server Error')
  })

  it('should set Content-Type to text/plain', () => {
    const { req, res, getHeaders } = createMockReqRes()
    sendStatus(req, res)(200)
    expect(getHeaders()['Content-Type']).toContain('text/plain')
  })

  it('should stringify the code for unknown status codes', () => {
    const { req, res, getBody } = createMockReqRes()
    sendStatus(req, res)(999)
    expect(res.statusCode).toBe(999)
    expect(getBody()).toBe('999')
  })

  it('should return the response object', () => {
    const { req, res } = createMockReqRes()
    const result = sendStatus(req, res)(200)
    expect(result).toBe(res)
  })
})
