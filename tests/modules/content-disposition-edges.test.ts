import { describe, expect, it } from 'vitest'
import { contentDisposition, parse } from '../../packages/content-disposition/src'

describe('contentDisposition - edge cases', () => {
  describe('format with no parameters', () => {
    it('should format type without parameters when parameters is null-ish', () => {
      expect(contentDisposition()).toBe('attachment')
    })
  })

  describe('createParams edge cases', () => {
    it('should handle non-latin filename with fallback defaulting to true', () => {
      const result = contentDisposition('\u0000control.pdf')
      expect(result).toContain('filename*=')
      expect(result).toContain('filename=')
    })

    it('should set filename* for non-ASCII names with explicit string fallback', () => {
      const result = contentDisposition('über.pdf', { fallback: 'uber.pdf' })
      expect(result).toContain('filename*=')
      expect(result).toContain('filename="uber.pdf"')
    })
  })
})

describe('parse - edge cases', () => {
  describe('extended parameter with empty value', () => {
    it('should handle a parameter ending with * that has a valid ext-value', () => {
      const result = parse("attachment; filename*=UTF-8''hello.pdf")
      expect(result.parameters.filename).toBe('hello.pdf')
    })
  })

  describe('parameter precedence', () => {
    it('should skip regular parameter if extended version already set', () => {
      const result = parse('attachment; filename*=UTF-8\'\'extended.pdf; filename="regular.pdf"')
      expect(result.parameters.filename).toBe('extended.pdf')
    })
  })

  describe('type validation in format', () => {
    it('should throw on invalid type characters', () => {
      expect(() => contentDisposition('file.pdf', { type: 'invalid type' })).toThrow('invalid type')
    })

    it('should throw on type with spaces', () => {
      expect(() => contentDisposition('file.pdf', { type: 'invalid type' })).toThrow('invalid type')
    })
  })
})
