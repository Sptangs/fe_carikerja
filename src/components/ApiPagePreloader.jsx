import { useSyncExternalStore } from 'react'
import { getActiveApiRequestCount, subscribeToApiRequests } from '../hooks/useApi'
import PagePreloader from './PagePreloader'

export default function ApiPagePreloader() {
  const isLoading = useSyncExternalStore(
    subscribeToApiRequests,
    () => getActiveApiRequestCount() > 0,
    () => false,
  )

  if (!isLoading) return null

  return <PagePreloader fullScreen label="Memuat data..." />
}
