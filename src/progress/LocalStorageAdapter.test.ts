import { beforeEach, describe, expect, it } from 'vitest'
import { LocalStorageAdapter } from './LocalStorageAdapter'

describe('LocalStorageAdapter', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('creates a profile and makes it active', () => {
    const store = new LocalStorageAdapter()
    const profile = store.createProfile('Avery', 'unicorn')

    expect(profile.id).toBeTruthy()
    expect(store.getActiveProfile()).toEqual(profile)
    expect(store.listProfiles()).toEqual([profile])
  })

  it('throws when recording a result with no active profile', () => {
    const store = new LocalStorageAdapter()
    expect(() => store.recordResult('letter-sound-match', 'level-1', { correct: 1, total: 1, stars: 1 })).toThrow()
  })

  it('records results scoped to the active profile and tracks best stars', () => {
    const store = new LocalStorageAdapter()
    store.createProfile('Avery', 'unicorn')

    store.recordResult('letter-sound-match', 'level-1', { correct: 2, total: 5, stars: 1 })
    store.recordResult('letter-sound-match', 'level-1', { correct: 5, total: 5, stars: 3 })
    store.recordResult('letter-sound-match', 'level-1', { correct: 3, total: 5, stars: 2 })

    expect(store.getStars('letter-sound-match', 'level-1')).toBe(3)
    expect(store.getStars('letter-sound-match', 'level-2')).toBe(0)
  })

  it('unlocks only the first level until the previous level has any stars', () => {
    const store = new LocalStorageAdapter()
    store.createProfile('Avery', 'unicorn')
    const order = ['level-1', 'level-2', 'level-3']

    expect(store.getUnlockedLevels('letter-sound-match', order)).toEqual(['level-1'])

    store.recordResult('letter-sound-match', 'level-1', { correct: 1, total: 5, stars: 1 })
    expect(store.getUnlockedLevels('letter-sound-match', order)).toEqual(['level-1', 'level-2'])

    store.recordResult('letter-sound-match', 'level-2', { correct: 5, total: 5, stars: 3 })
    expect(store.getUnlockedLevels('letter-sound-match', order)).toEqual(order)
  })

  it('keeps separate profiles separate', () => {
    const store = new LocalStorageAdapter()
    const avery = store.createProfile('Avery', 'unicorn')
    store.recordResult('count-the-sparkles', 'level-1', { correct: 5, total: 5, stars: 3 })

    store.createProfile('Jordan', 'rainbow')
    expect(store.getStars('count-the-sparkles', 'level-1')).toBe(0)

    store.setActiveProfile(avery.id)
    expect(store.getStars('count-the-sparkles', 'level-1')).toBe(3)
  })

  it('survives a reload by re-reading the persisted schema', () => {
    const first = new LocalStorageAdapter()
    first.createProfile('Avery', 'unicorn')
    first.recordResult('letter-sound-match', 'level-1', { correct: 5, total: 5, stars: 3 })

    const second = new LocalStorageAdapter()
    expect(second.getActiveProfile()?.name).toBe('Avery')
    expect(second.getStars('letter-sound-match', 'level-1')).toBe(3)
  })
})
