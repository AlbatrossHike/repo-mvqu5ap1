import { describe, expect, it, vi } from 'vitest'
import { App } from '../../packages/app/src'
import { InitAppAndTest } from '../../test_helpers/initAppAndTest'

describe('onErrorHandler', () => {
  it('should respond with 500 for string errors', async () => {
    const { fetch } = InitAppAndTest((_req, _res) => {
      throw 'string error'
    })

    await fetch('/').expect(500, 'string error')
  })

  it('should respond with 500 for Buffer errors', async () => {
    const { fetch } = InitAppAndTest((_req, _res) => {
      throw Buffer.from('buffer error')
    })

    await fetch('/').expect(500, 'buffer error')
  })

  it('should respond with the error code from STATUS_CODES', async () => {
    const { fetch } = InitAppAndTest((_req, _res) => {
      const err = new Error('not found') as any
      err.code = 404
      throw err
    })

    await fetch('/').expect(404)
  })

  it('should respond with error.status if code is not in STATUS_CODES', async () => {
    const { fetch } = InitAppAndTest((_req, _res) => {
      const err = new Error('custom error') as any
      err.status = 503
      throw err
    })

    await fetch('/').expect(503)
  })

  it('should respond with 500 and error message for generic errors', async () => {
    const { fetch } = InitAppAndTest((_req, _res) => {
      throw new Error('something went wrong')
    })

    await fetch('/').expect(500, 'something went wrong')
  })

  it('should delegate to parent app onError if using default handler', async () => {
    const parent = new App()
    const child = new App()

    let parentHandled = false
    parent.onError = (_err, _req, res) => {
      parentHandled = true
      res.writeHead(503).end('parent handled')
    }

    child.get('/', (_req, _res) => {
      throw new Error('child error')
    })

    parent.use('/child', child)

    const { makeFetch } = await import('supertest-fetch')
    const server = parent.listen()
    const fetch = makeFetch(server)

    await fetch('/child/').expect(503, 'parent handled')
    expect(parentHandled).toBe(true)
  })

  it('should use custom onError when provided', async () => {
    const app = new App({
      onError: (_err, _req, res) => {
        res.writeHead(418).end('custom error handler')
      }
    })

    app.get('/', (_req, _res) => {
      throw new Error('test')
    })

    const { makeFetch } = await import('supertest-fetch')
    const server = app.listen()
    const fetch = makeFetch(server)

    await fetch('/').expect(418, 'custom error handler')
  })
})
