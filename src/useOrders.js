import { useEffect, useState } from 'react'
import { fetchOpenOrders } from './api/openOrders.js'

export function useOrders() {
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    fetchOpenOrders(controller.signal)
      .then(setOrders)
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message)
      })
    return () => controller.abort()
  }, [])

  return { orders, setOrders, error }
}
