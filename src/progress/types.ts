export interface Profile {
  id: string
  name: string
  avatar: string
  createdAt: string
}

export interface LevelResult {
  id: string
  profileId: string
  gameId: string
  levelId: string
  correct: number
  total: number
  stars: 0 | 1 | 2 | 3
  timestamp: string
}

export interface RecordResultInput {
  correct: number
  total: number
  stars: 0 | 1 | 2 | 3
}

/**
 * Everything the app needs to read/write progress, independent of where it's
 * stored. v1 ships LocalStorageAdapter only; a future RemoteProgressStore
 * implements the same interface so no call site has to change.
 */
export interface ProgressStore {
  createProfile(name: string, avatar: string): Profile
  getActiveProfile(): Profile | null
  setActiveProfile(profileId: string): void
  listProfiles(): Profile[]
  recordResult(gameId: string, levelId: string, result: RecordResultInput): LevelResult
  getBestResult(gameId: string, levelId: string): LevelResult | null
  getStars(gameId: string, levelId: string): number
  getUnlockedLevels(gameId: string, allLevelIdsInOrder: string[]): string[]
}
