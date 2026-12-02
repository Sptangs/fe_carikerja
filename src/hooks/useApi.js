import { useCallback, useEffect, useRef, useState } from 'react'
import apiClient from '../lib/apiClient'
import { getToken } from '../lib/token'

const CACHE_TTL = 30_000
const responseCache = new Map()
const pendingRequests = new Map()
const requestListeners = new Set()
let activeRequestCount = 0

export function subscribeToApiRequests(listener) {
  requestListeners.add(listener)
  return () => requestListeners.delete(listener)
}

export function getActiveApiRequestCount() {
  return activeRequestCount
}

function trackApiRequest(request) {
  activeRequestCount += 1
  requestListeners.forEach((listener) => listener())

  return Promise.resolve(request).then(
    (result) => {
      activeRequestCount -= 1
      requestListeners.forEach((listener) => listener())
      return result
    },
    (error) => {
      activeRequestCount -= 1
      requestListeners.forEach((listener) => listener())
      throw error
    },
  )
}

function getCacheKey(path) {
  return `${getToken() ?? 'public'}:${path}`
}

function getCachedResponse(path) {
  if (!path) return null
  const entry = responseCache.get(getCacheKey(path))
  if (!entry) return null
  return entry
}

function setCachedResponse(path, payload) {
  if (!path) return
  responseCache.set(getCacheKey(path), {
    data: payload?.data ?? null,
    meta: payload?.meta ?? null,
    timestamp: Date.now(),
  })

  if (responseCache.size > 50) {
    const oldestKey = responseCache.keys().next().value
    responseCache.delete(oldestKey)
  }
}

export function useApi(path, { immediate = true } = {}) {
  const cached = getCachedResponse(path)
  const [state, setState] = useState(() => ({
    data: cached?.data ?? null,
    meta: cached?.meta ?? null,
    loading: immediate && !cached,
    error: null,
  }))
  const requestSequence = useRef(0)

  const execute = useCallback(
    async (options = {}) => {
      if (!path) return null

      const sequence = ++requestSequence.current
      setState((prev) => ({ ...prev, loading: true, error: null }))

      try {
        const payload = await trackApiRequest(apiClient(path, options))
        if (sequence !== requestSequence.current) return payload
        setCachedResponse(path, payload)
        setState({
          data: payload?.data ?? null,
          meta: payload?.meta ?? null,
          loading: false,
          error: null,
        })
        return payload
      } catch (error) {
        if (sequence === requestSequence.current) {
          setState((prev) => ({ ...prev, loading: false, error }))
        }
        throw error
      }
    },
    [path],
  )

  useEffect(() => {
    if (!path) {
      ++requestSequence.current
      setState({ data: null, meta: null, loading: false, error: null })
      return undefined
    }

    const sequence = ++requestSequence.current
    if (!immediate) return undefined

    const cachedResponse = getCachedResponse(path)
    const hasFreshCache = cachedResponse && Date.now() - cachedResponse.timestamp < CACHE_TTL

    if (cachedResponse) {
      setState({
        data: cachedResponse.data,
        meta: cachedResponse.meta,
        loading: false,
        error: null,
      })
    } else {
      setState((prev) => ({ ...prev, loading: true, error: null }))
    }

    if (hasFreshCache) return undefined

    const cacheKey = getCacheKey(path)

    async function run() {
      try {
        let payload = pendingRequests.get(cacheKey)
        if (!payload) {
          payload = apiClient(path)
          pendingRequests.set(cacheKey, payload)
          payload.then(
            () => pendingRequests.delete(cacheKey),
            () => pendingRequests.delete(cacheKey),
          )
        }

        payload = await trackApiRequest(payload)
        if (sequence !== requestSequence.current) return
        setCachedResponse(path, payload)
        setState({
          data: payload?.data ?? null,
          meta: payload?.meta ?? null,
          loading: false,
          error: null,
        })
      } catch (error) {
        if (error?.name === 'AbortError') return
        if (sequence === requestSequence.current) {
          setState((prev) => ({ ...prev, loading: false, error }))
        }
      }
    }

    run()
  }, [path, immediate])

  return { ...state, refetch: execute }
}

export default useApi
