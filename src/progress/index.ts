import { LocalStorageAdapter } from './LocalStorageAdapter'
import type { ProgressStore } from './types'

export type { Profile, LevelResult, ProgressStore, RecordResultInput } from './types'

type BackendMode = 'local' | 'remote'

const BACKEND_MODE: BackendMode = (import.meta.env.VITE_BACKEND_MODE as BackendMode) ?? 'local'

let store: ProgressStore | null = null

/**
 * Single seam between the app and wherever progress actually lives. Every
 * screen should go through this instead of touching localStorage directly,
 * so adding a RemoteProgressStore later is a one-line swap here.
 */
export function getProgressStore(): ProgressStore {
  if (!store) {
    if (BACKEND_MODE === 'remote') {
      throw new Error('Remote progress backend not implemented yet')
    }
    store = new LocalStorageAdapter()
  }
  return store
}
