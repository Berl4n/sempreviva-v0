// Local storage utilities for data persistence
export const STORAGE_KEYS = {
  USERS: "sempreviva_users",
  DONORS: "sempreviva_donors",
  DONATIONS: "sempreviva_donations",
  CURRENT_USER: "sempreviva_current_user",
  CURRENT_DONOR: "sempreviva_current_donor",
} as const

export function getFromStorage<T>(key: string): T | null {
  if (typeof window === "undefined") return null
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : null
  } catch (error) {
    console.error(`Error reading ${key} from storage:`, error)
    return null
  }
}

export function saveToStorage<T>(key: string, data: T): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch (error) {
    console.error(`Error saving ${key} to storage:`, error)
  }
}

export function removeFromStorage(key: string): void {
  if (typeof window === "undefined") return
  try {
    localStorage.removeItem(key)
  } catch (error) {
    console.error(`Error removing ${key} from storage:`, error)
  }
}

// Initialize default admin user if not exists
export function initializeDefaultData() {
  const users = getFromStorage<any[]>(STORAGE_KEYS.USERS)
  if (!users || users.length === 0) {
    const defaultAdmin = {
      id: "1",
      name: "Administrador",
      email: "admin@sempreviva.org",
      password: "admin123", // In production, this would be hashed
      role: "admin",
      createdAt: new Date().toISOString(),
    }
    saveToStorage(STORAGE_KEYS.USERS, [defaultAdmin])
  }
}
