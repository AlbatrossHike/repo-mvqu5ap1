import { mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { View } from '../../packages/app/src/view'

const testDir = join(tmpdir(), `tinyhttp-view-test-${Date.now()}`)

beforeAll(() => {
  mkdirSync(testDir, { recursive: true })
  mkdirSync(join(testDir, 'subdir'), { recursive: true })
  writeFileSync(join(testDir, 'index.html'), '<h1>Hello</h1>')
  writeFileSync(join(testDir, 'template.eta'), '<%= it.name %>')
  writeFileSync(join(testDir, 'subdir', 'index.html'), '<h1>Sub</h1>')
})

describe('View', () => {
  describe('constructor', () => {
    it('should throw if no extension and no default engine', () => {
      expect(() => new View('template', {})).toThrow('No default engine was specified and no extension was provided.')
    })

    it('should throw if no engine is found for the extension', () => {
      expect(() => new View('template.html', { root: testDir, engines: {} })).toThrow('No engine was found for .html')
    })

    it('should throw if view file is not found', () => {
      const engine = (_path: string, _data: any, _opts: any, cb: any) => cb(null, '')
      expect(
        () =>
          new View('nonexistent.html', {
            root: testDir,
            engines: { '.html': engine }
          })
      ).toThrow(/Failed to lookup view/)
    })

    it('should resolve view by filename with extension', () => {
      const engine = (_path: string, _data: any, _opts: any, cb: any) => cb(null, '')
      const view = new View('index.html', {
        root: testDir,
        engines: { '.html': engine }
      })
      expect(view.path).toBe(join(testDir, 'index.html'))
      expect(view.ext).toBe('.html')
    })

    it('should use default engine when no extension in name', () => {
      const engine = (_path: string, _data: any, _opts: any, cb: any) => cb(null, '')
      const view = new View('index', {
        root: testDir,
        defaultEngine: 'html',
        engines: { '.html': engine }
      })
      expect(view.ext).toBe('.html')
      expect(view.path).toBe(join(testDir, 'index.html'))
    })

    it('should add dot to default engine if missing', () => {
      const engine = (_path: string, _data: any, _opts: any, cb: any) => cb(null, '')
      const view = new View('index', {
        root: testDir,
        defaultEngine: 'html',
        engines: { '.html': engine }
      })
      expect(view.ext).toBe('.html')
    })

    it('should handle default engine that already starts with dot', () => {
      const engine = (_path: string, _data: any, _opts: any, cb: any) => cb(null, '')
      const view = new View('index', {
        root: testDir,
        defaultEngine: '.html',
        engines: { '.html': engine }
      })
      expect(view.ext).toBe('.html')
    })

    it('should support multiple root directories', () => {
      const engine = (_path: string, _data: any, _opts: any, cb: any) => cb(null, '')
      const view = new View('index.html', {
        root: ['/nonexistent', testDir],
        engines: { '.html': engine }
      })
      expect(view.path).toBe(join(testDir, 'index.html'))
    })

    it('should show multiple directories in error message', () => {
      const engine = (_path: string, _data: any, _opts: any, cb: any) => cb(null, '')
      expect(
        () =>
          new View('missing.html', {
            root: ['/dir1', '/dir2', '/dir3'],
            engines: { '.html': engine }
          })
      ).toThrow(/directories "\/dir1", "\/dir2" or "\/dir3"/)
    })

    it('should resolve index files in subdirectories', () => {
      const engine = (_path: string, _data: any, _opts: any, cb: any) => cb(null, '')
      const view = new View('subdir.html', {
        root: testDir,
        engines: { '.html': engine }
      })
      expect(view.path).toBe(join(testDir, 'subdir', 'index.html'))
    })
  })

  describe('render', () => {
    it('should call the engine with path, data, options, and callback', () => {
      const calls: any[] = []
      const engine = (path: string, data: any, opts: any, cb: any) => {
        calls.push({ path, data, opts })
        cb(null, '<h1>rendered</h1>')
      }
      const view = new View('index.html', {
        root: testDir,
        engines: { '.html': engine }
      })

      let result: any
      view.render({} as any, { title: 'Test' }, (_err, html) => {
        result = html
      })

      expect(calls).toHaveLength(1)
      expect(calls[0].path).toBe(join(testDir, 'index.html'))
      expect(calls[0].data).toEqual({ title: 'Test' })
      expect(result).toBe('<h1>rendered</h1>')
    })
  })
})
