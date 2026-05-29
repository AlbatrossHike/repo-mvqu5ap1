import { describe, expect, it } from 'vitest'
import { fresh } from '../../packages/req/src/fresh'

describe('fresh(reqHeaders, resHeaders)', () => {
  describe('when no cache validators are present', () => {
    it('should return false', () => {
      expect(fresh({}, {})).toBe(false)
    })
  })

  describe('when cache-control: no-cache is present', () => {
    it('should return false', () => {
      expect(fresh({ 'cache-control': 'no-cache' }, {})).toBe(false)
    })
    it('should return false even with matching etag', () => {
      expect(fresh({ 'cache-control': 'no-cache', 'if-none-match': '"foo"' }, { etag: '"foo"' })).toBe(false)
    })
    it('should return false with no-cache alongside other directives', () => {
      expect(fresh({ 'cache-control': 'max-age=0, no-cache', 'if-none-match': '"foo"' }, { etag: '"foo"' })).toBe(false)
    })
  })

  describe('when if-none-match is present', () => {
    it('should return true when etag matches', () => {
      expect(fresh({ 'if-none-match': '"foo"' }, { etag: '"foo"' })).toBe(true)
    })
    it('should return false when etag does not match', () => {
      expect(fresh({ 'if-none-match': '"foo"' }, { etag: '"bar"' })).toBe(false)
    })
    it('should return true with weak etag match (W/ on response)', () => {
      expect(fresh({ 'if-none-match': '"foo"' }, { etag: 'W/"foo"' })).toBe(true)
    })
    it('should return true with weak etag match (W/ on request)', () => {
      expect(fresh({ 'if-none-match': 'W/"foo"' }, { etag: '"foo"' })).toBe(true)
    })
    it('should return true when etag is in a list', () => {
      expect(fresh({ 'if-none-match': '"bar", "foo", "baz"' }, { etag: '"foo"' })).toBe(true)
    })
    it('should return false when etag is not in the list', () => {
      expect(fresh({ 'if-none-match': '"bar", "baz"' }, { etag: '"foo"' })).toBe(false)
    })
    it('should return true with wildcard *', () => {
      expect(fresh({ 'if-none-match': '*' }, { etag: '"foo"' })).toBe(true)
    })
    it('should return false when response has no etag', () => {
      expect(fresh({ 'if-none-match': '"foo"' }, {})).toBe(false)
    })
    it('should handle etags with spaces in the list', () => {
      expect(fresh({ 'if-none-match': '"bar" , "foo" , "baz"' }, { etag: '"foo"' })).toBe(true)
    })
  })

  describe('when if-modified-since is present', () => {
    it('should return true when last-modified is before if-modified-since', () => {
      expect(
        fresh(
          { 'if-modified-since': 'Sat, 01 Jan 2022 00:00:00 GMT' },
          { 'last-modified': 'Fri, 01 Jan 2021 00:00:00 GMT' }
        )
      ).toBe(true)
    })
    it('should return true when last-modified equals if-modified-since', () => {
      expect(
        fresh(
          { 'if-modified-since': 'Sat, 01 Jan 2022 00:00:00 GMT' },
          { 'last-modified': 'Sat, 01 Jan 2022 00:00:00 GMT' }
        )
      ).toBe(true)
    })
    it('should return false when last-modified is after if-modified-since', () => {
      expect(
        fresh(
          { 'if-modified-since': 'Sat, 01 Jan 2022 00:00:00 GMT' },
          { 'last-modified': 'Sun, 01 Jan 2023 00:00:00 GMT' }
        )
      ).toBe(false)
    })
    it('should return false when response has no last-modified', () => {
      expect(fresh({ 'if-modified-since': 'Sat, 01 Jan 2022 00:00:00 GMT' }, {})).toBe(false)
    })
  })

  describe('when both if-none-match and if-modified-since are present', () => {
    it('should return true when both match', () => {
      expect(
        fresh(
          { 'if-none-match': '"foo"', 'if-modified-since': 'Sat, 01 Jan 2022 00:00:00 GMT' },
          { etag: '"foo"', 'last-modified': 'Fri, 01 Jan 2021 00:00:00 GMT' }
        )
      ).toBe(true)
    })
    it('should return false when etag does not match', () => {
      expect(
        fresh(
          { 'if-none-match': '"foo"', 'if-modified-since': 'Sat, 01 Jan 2022 00:00:00 GMT' },
          { etag: '"bar"', 'last-modified': 'Fri, 01 Jan 2021 00:00:00 GMT' }
        )
      ).toBe(false)
    })
    it('should return false when modified after if-modified-since', () => {
      expect(
        fresh(
          { 'if-none-match': '"foo"', 'if-modified-since': 'Sat, 01 Jan 2022 00:00:00 GMT' },
          { etag: '"foo"', 'last-modified': 'Sun, 01 Jan 2023 00:00:00 GMT' }
        )
      ).toBe(false)
    })
  })
})
