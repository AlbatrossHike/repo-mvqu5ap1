import { describe, expect, it } from 'vitest'
import { Negotiator } from '../../packages/accepts/src/negotiator'

describe('Negotiator - media type edge cases', () => {
  describe('media type with parameters', () => {
    it('should match media types with wildcard params (spec.params[k] === "*")', () => {
      const req = { headers: { accept: 'text/html; charset=*' } }
      const negotiator = new Negotiator(req)
      const result = negotiator.mediaTypes(['text/html'])
      expect(result).toContain('text/html')
    })

    it('should match media type when params match case-insensitively', () => {
      const req = { headers: { accept: 'text/html; charset=UTF-8' } }
      const negotiator = new Negotiator(req)
      const result = negotiator.mediaTypes(['text/html;charset=utf-8'])
      expect(result).toContain('text/html;charset=utf-8')
    })

    it('should not match media type when params do not match', () => {
      const req = { headers: { accept: 'text/html; charset=utf-8' } }
      const negotiator = new Negotiator(req)
      const result = negotiator.mediaTypes(['text/html;charset=iso-8859-1'])
      expect(result).toEqual([])
    })

    it('should prefer more specific media types (higher s value)', () => {
      const req = { headers: { accept: 'text/html, text/*' } }
      const negotiator = new Negotiator(req)
      const result = negotiator.mediaTypes(['text/html', 'text/plain'])
      expect(result[0]).toBe('text/html')
    })
  })

  describe('compareSpecs ordering', () => {
    it('should sort by quality first', () => {
      const req = { headers: { accept: 'text/html;q=0.9, application/json;q=1.0' } }
      const negotiator = new Negotiator(req)
      const result = negotiator.mediaTypes(['text/html', 'application/json'])
      expect(result[0]).toBe('application/json')
    })

    it('should sort by specificity when quality is equal', () => {
      const req = { headers: { accept: 'text/*, text/html' } }
      const negotiator = new Negotiator(req)
      const result = negotiator.mediaTypes(['text/html', 'text/plain'])
      expect(result[0]).toBe('text/html')
    })

    it('should maintain order for equal priority items', () => {
      const req = { headers: { accept: '*/*' } }
      const negotiator = new Negotiator(req)
      const result = negotiator.mediaTypes(['text/html', 'application/json', 'text/plain'])
      expect(result).toHaveLength(3)
      expect(result[0]).toBe('text/html')
    })
  })

  describe('charsets', () => {
    it('should return all charsets when no preference given', () => {
      const req = { headers: {} }
      const negotiator = new Negotiator(req)
      const result = negotiator.charsets()
      expect(result).toContain('*')
    })

    it('should return preferred charsets in order', () => {
      const req = { headers: { 'accept-charset': 'utf-8, iso-8859-1;q=0.5' } }
      const negotiator = new Negotiator(req)
      const result = negotiator.charsets(['utf-8', 'iso-8859-1'])
      expect(result[0]).toBe('utf-8')
      expect(result[1]).toBe('iso-8859-1')
    })

    it('should exclude charsets with q=0', () => {
      const req = { headers: { 'accept-charset': 'utf-8, iso-8859-1;q=0' } }
      const negotiator = new Negotiator(req)
      const result = negotiator.charsets(['utf-8', 'iso-8859-1'])
      expect(result).toContain('utf-8')
      expect(result).not.toContain('iso-8859-1')
    })
  })

  describe('encodings', () => {
    it('should return preferred encodings in order', () => {
      const req = { headers: { 'accept-encoding': 'gzip, deflate;q=0.5' } }
      const negotiator = new Negotiator(req)
      const result = negotiator.encodings(['gzip', 'deflate'])
      expect(result[0]).toBe('gzip')
    })

    it('should handle identity encoding', () => {
      const req = { headers: { 'accept-encoding': 'identity' } }
      const negotiator = new Negotiator(req)
      const result = negotiator.encodings(['identity'])
      expect(result).toContain('identity')
    })

    it('should handle wildcard encoding', () => {
      const req = { headers: { 'accept-encoding': '*' } }
      const negotiator = new Negotiator(req)
      const result = negotiator.encodings(['gzip', 'deflate'])
      expect(result).toContain('gzip')
      expect(result).toContain('deflate')
    })
  })

  describe('languages', () => {
    it('should return preferred languages in order', () => {
      const req = { headers: { 'accept-language': 'en, fr;q=0.8, de;q=0.5' } }
      const negotiator = new Negotiator(req)
      const result = negotiator.languages(['en', 'fr', 'de'])
      expect(result[0]).toBe('en')
      expect(result[1]).toBe('fr')
      expect(result[2]).toBe('de')
    })

    it('should handle language with region subtag', () => {
      const req = { headers: { 'accept-language': 'en-US, en;q=0.8' } }
      const negotiator = new Negotiator(req)
      const result = negotiator.languages(['en-US', 'en'])
      expect(result[0]).toBe('en-US')
    })

    it('should exclude languages with q=0', () => {
      const req = { headers: { 'accept-language': 'en, fr;q=0' } }
      const negotiator = new Negotiator(req)
      const result = negotiator.languages(['en', 'fr'])
      expect(result).toContain('en')
      expect(result).not.toContain('fr')
    })
  })

  describe('media types with no provided list', () => {
    it('should return all accepted types in quality order', () => {
      const req = { headers: { accept: 'text/html, application/json;q=0.8' } }
      const negotiator = new Negotiator(req)
      const result = negotiator.mediaTypes()
      expect(result[0]).toBe('text/html')
      expect(result[1]).toBe('application/json')
    })

    it('should handle undefined accept header', () => {
      const req = { headers: {} }
      const negotiator = new Negotiator(req)
      const result = negotiator.mediaTypes()
      expect(result).toContain('*/*')
    })
  })

  describe('array headers', () => {
    it('should handle array accept-charset header', () => {
      const req = { headers: { 'accept-charset': ['utf-8', 'iso-8859-1'] } }
      const negotiator = new Negotiator(req)
      const result = negotiator.charsets()
      expect(result).toContain('utf-8')
      expect(result).toContain('iso-8859-1')
    })

    it('should handle array accept-encoding header', () => {
      const req = { headers: { 'accept-encoding': ['gzip', 'deflate'] } }
      const negotiator = new Negotiator(req)
      const result = negotiator.encodings()
      expect(result).toContain('gzip')
      expect(result).toContain('deflate')
    })

    it('should handle array accept-language header', () => {
      const req = { headers: { 'accept-language': ['en', 'fr'] } }
      const negotiator = new Negotiator(req)
      const result = negotiator.languages()
      expect(result).toContain('en')
      expect(result).toContain('fr')
    })

    it('should handle array accept header', () => {
      const req = { headers: { accept: ['text/html', 'application/json'] } }
      const negotiator = new Negotiator(req)
      const result = negotiator.mediaTypes()
      expect(result).toContain('text/html')
      expect(result).toContain('application/json')
    })
  })
})
