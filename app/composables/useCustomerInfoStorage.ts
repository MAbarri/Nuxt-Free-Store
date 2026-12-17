export interface StoredCustomerInfo {
  fullName: string
  phone: string
  email?: string
  city: string
  addressLine: string
  deliveryInstructions: string
}

const STORAGE_KEY = 'customer-delivery-info'

/**
 * Persists the buyer's delivery details (name/phone/city/address/etc.) to
 * `localStorage` so returning visitors don't have to retype them on every
 * product's order form or at cart checkout — a real friction reducer for a
 * cash-on-delivery store where the same local shopper often orders more than
 * once. Deliberately *not* reactive/live-synced: callers load once on mount
 * and save on every change, so a field only ever gets refilled on a fresh
 * page load (reload, or navigating to another product), never overwritten
 * out from under someone mid-edit.
 */
export function useCustomerInfoStorage() {
  function load(): Partial<StoredCustomerInfo> {
    if (import.meta.server) return {}
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? JSON.parse(raw) : {}
    }
    catch {
      return {}
    }
  }

  function save(info: Partial<StoredCustomerInfo>) {
    if (import.meta.server) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(info))
    }
    catch {
      // Private browsing / storage disabled — silently skip, never breaks ordering.
    }
  }

  return { load, save }
}
