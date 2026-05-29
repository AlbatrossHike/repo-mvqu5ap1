import { describe, expect, it } from 'vitest'
import { App } from '../../packages/app/src'
import { InitAppAndTest } from '../../test_helpers/initAppAndTest'

describe('App.use() edge cases', () => {
  it('should handle use() with a string path', async () => {
    const app = new App()

    app.use('/api', (_req, res) => {
      res.end('api route')
    })

    const server = app.listen()
    const { makeFetch } = await import('supertest-fetch')
    const fetch = makeFetch(server)

    await fetch('/api').expect(200, 'api route')
  })

  it('should handle use() with an array of paths', async () => {
    const app = new App()

    app.use(['/foo', '/bar'], (_req, res) => {
      res.end('multi-path')
    })

    const server = app.listen()
    const { makeFetch } = await import('supertest-fetch')
    const fetch = makeFetch(server)

    await fetch('/foo').expect(200, 'multi-path')
    await fetch('/bar').expect(200, 'multi-path')
  })

  it('should handle use() with sub-app', async () => {
    const app = new App()
    const subApp = new App()

    subApp.get('/hello', (_req, res) => {
      res.end('hello from sub')
    })

    app.use('/sub', subApp)

    const server = app.listen()
    const { makeFetch } = await import('supertest-fetch')
    const fetch = makeFetch(server)

    await fetch('/sub/hello').expect(200, 'hello from sub')
  })

  it('should handle use() with function as first argument (no path)', async () => {
    const app = new App()

    app.use((_req, res) => {
      res.end('no path')
    })

    const server = app.listen()
    const { makeFetch } = await import('supertest-fetch')
    const fetch = makeFetch(server)

    await fetch('/anything').expect(200, 'no path')
  })
})

describe('App request handling edge cases', () => {
  it('should return 400 for malformed URI parameters', async () => {
    const { fetch } = InitAppAndTest(
      (req, res) => {
        res.end(`param: ${req.params.name}`)
      },
      '/:name',
      'get'
    )

    await fetch('/%E0%A4%A').expect(400)
  })

  it('should handle routes with wildcard params', async () => {
    const app = new App()

    app.get('/files/*', (req, res) => {
      res.end(`wild: ${req.params.wild}`)
    })

    const server = app.listen()
    const { makeFetch } = await import('supertest-fetch')
    const fetch = makeFetch(server)

    await fetch('/files/path/to/file.txt').expect(200, 'wild: path/to/file.txt')
  })
})
