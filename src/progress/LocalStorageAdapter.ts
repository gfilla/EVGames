import { v4 as uuid } from 'uuid'
import type { LevelResult, Profile, ProgressStore, RecordResultInput } from './types'

const STORAGE_KEY = 'edugame:progress'
const CURRENT_SCHEMA_VERSION = 1

interface PersistedSchemaV1 {
  schemaVersion: 1
  activeProfileId: string | null
  profiles: Profile[]
  results: LevelResult[]
}

type PersistedSchema = PersistedSchemaV1

function emptySchema(): PersistedSchema {
  return { schemaVersion: CURRENT_SCHEMA_VERSION, activeProfileId: null, profiles: [], results: [] }
}

/**
 * Bumps old saves forward to the current shape. Add a case per past version
 * as the schema evolves — never mutate old cases, only add new ones.
 */
function migrate(data: { schemaVersion: number } & Record<string, unknown>): PersistedSchema {
  switch (data.schemaVersion) {
    case CURRENT_SCHEMA_VERSION:
      return data as unknown as PersistedSchema
    default:
      return emptySchema()
  }
}

function load(): PersistedSchema {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return emptySchema()
  try {
    const parsed = JSON.parse(raw)
    return migrate(parsed)
  } catch {
    return emptySchema()
  }
}

function save(data: PersistedSchema): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export class LocalStorageAdapter implements ProgressStore {
  createProfile(name: string, avatar: string): Profile {
    const data = load()
    const profile: Profile = { id: uuid(), name, avatar, createdAt: new Date().toISOString() }
    data.profiles.push(profile)
    data.activeProfileId = profile.id
    save(data)
    return profile
  }

  getActiveProfile(): Profile | null {
    const data = load()
    return data.profiles.find((p) => p.id === data.activeProfileId) ?? null
  }

  setActiveProfile(profileId: string): void {
    const data = load()
    if (!data.profiles.some((p) => p.id === profileId)) return
    data.activeProfileId = profileId
    save(data)
  }

  listProfiles(): Profile[] {
    return load().profiles
  }

  recordResult(gameId: string, levelId: string, result: RecordResultInput): LevelResult {
    const data = load()
    const profileId = data.activeProfileId
    if (!profileId) throw new Error('No active profile — create one before recording results')

    const entry: LevelResult = {
      id: uuid(),
      profileId,
      gameId,
      levelId,
      correct: result.correct,
      total: result.total,
      stars: result.stars,
      timestamp: new Date().toISOString(),
    }
    data.results.push(entry)
    save(data)
    return entry
  }

  getBestResult(gameId: string, levelId: string): LevelResult | null {
    const data = load()
    const profileId = data.activeProfileId
    const matches = data.results.filter(
      (r) => r.profileId === profileId && r.gameId === gameId && r.levelId === levelId,
    )
    if (matches.length === 0) return null
    return matches.reduce((best, r) => (r.stars > best.stars ? r : best))
  }

  getStars(gameId: string, levelId: string): number {
    return this.getBestResult(gameId, levelId)?.stars ?? 0
  }

  getUnlockedLevels(gameId: string, allLevelIdsInOrder: string[]): string[] {
    const unlocked: string[] = []
    for (let i = 0; i < allLevelIdsInOrder.length; i++) {
      const levelId = allLevelIdsInOrder[i]
      if (i === 0) {
        unlocked.push(levelId)
        continue
      }
      const previousLevelId = allLevelIdsInOrder[i - 1]
      if (this.getStars(gameId, previousLevelId) > 0) {
        unlocked.push(levelId)
      } else {
        break
      }
    }
    return unlocked
  }
}
