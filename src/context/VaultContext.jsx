import { createContext, useContext, useCallback, useEffect, useMemo, useState } from 'react'
import {
  loadCapsules,
  addCapsule as addCapsuleStore,
  updateCapsule as updateCapsuleStore,
  deleteCapsule as deleteCapsuleStore,
  loadSettings,
  saveSettings as saveSettingsStore,
} from '../lib/storage.js'

const VaultContext = createContext(null)

export function VaultProvider({ children }) {
  const [capsules, setCapsules] = useState(() => loadCapsules())
  const [settings, setSettings] = useState(() => loadSettings())

  // Apply theme to <html> so CSS variables can react.
  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme
    document.documentElement.dataset.reduceMotion = settings.reduceMotion ? 'true' : 'false'
  }, [settings.theme, settings.reduceMotion])

  const addCapsule = useCallback((capsule) => {
    setCapsules(addCapsuleStore(capsule))
  }, [])

  const updateCapsule = useCallback((id, patch) => {
    setCapsules(updateCapsuleStore(id, patch))
  }, [])

  const removeCapsule = useCallback((id) => {
    setCapsules(deleteCapsuleStore(id))
  }, [])

  const refresh = useCallback(() => {
    setCapsules(loadCapsules())
  }, [])

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch }
      saveSettingsStore(next)
      return next
    })
  }, [])

  const value = useMemo(
    () => ({
      capsules,
      settings,
      addCapsule,
      updateCapsule,
      removeCapsule,
      refresh,
      updateSettings,
    }),
    [capsules, settings, addCapsule, updateCapsule, removeCapsule, refresh, updateSettings],
  )

  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useVault() {
  const ctx = useContext(VaultContext)
  if (!ctx) throw new Error('useVault must be used within a VaultProvider')
  return ctx
}
