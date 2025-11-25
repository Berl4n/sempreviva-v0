"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { userService, donorService } from "./data-service"
import { getFromStorage, saveToStorage, removeFromStorage, STORAGE_KEYS, initializeDefaultData } from "./storage"
import type { User, Donor } from "./types"

interface AuthContextType {
  user: User | null
  donor: Donor | null
  login: (email: string, password: string) => Promise<boolean>
  registerDonor: (
    donorData: Omit<Donor, "id" | "createdAt" | "updatedAt">,
  ) => Promise<{ success: boolean; error?: string }>
  loginDonor: (email: string, password: string) => Promise<boolean>
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [donor, setDonor] = useState<Donor | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // Initialize default data on first load
    initializeDefaultData()

    // Check for existing session
    const currentUser = getFromStorage<User>(STORAGE_KEYS.CURRENT_USER)
    const currentDonor = getFromStorage<Donor>(STORAGE_KEYS.CURRENT_DONOR)
    if (currentUser) {
      setUser(currentUser)
    }
    if (currentDonor) {
      setDonor(currentDonor)
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    const foundUser = userService.getByEmail(email)

    if (foundUser && foundUser.password === password) {
      setUser(foundUser)
      saveToStorage(STORAGE_KEYS.CURRENT_USER, foundUser)
      return true
    }

    return false
  }

  const registerDonor = async (
    donorData: Omit<Donor, "id" | "createdAt" | "updatedAt">,
  ): Promise<{ success: boolean; error?: string }> => {
    // Check if email already exists
    const existingByEmail = donorService.getByEmail(donorData.email)
    if (existingByEmail) {
      return { success: false, error: "Email já cadastrado" }
    }

    // Check if CPF/CNPJ already exists
    const existingByCpfCnpj = donorService.getByCpfCnpj(donorData.cpfCnpj)
    if (existingByCpfCnpj) {
      return { success: false, error: "CPF/CNPJ já cadastrado" }
    }

    try {
      const newDonor = donorService.create(donorData)
      setDonor(newDonor)
      saveToStorage(STORAGE_KEYS.CURRENT_DONOR, newDonor)
      return { success: true }
    } catch (error) {
      return { success: false, error: "Erro ao criar conta" }
    }
  }

  const loginDonor = async (email: string, password: string): Promise<boolean> => {
    const foundDonor = donorService.getByEmail(email)

    if (foundDonor && foundDonor.password === password) {
      setDonor(foundDonor)
      saveToStorage(STORAGE_KEYS.CURRENT_DONOR, foundDonor)
      return true
    }

    return false
  }

  const logout = () => {
    setUser(null)
    setDonor(null)
    removeFromStorage(STORAGE_KEYS.CURRENT_USER)
    removeFromStorage(STORAGE_KEYS.CURRENT_DONOR)
    router.push("/login")
  }

  return (
    <AuthContext.Provider value={{ user, donor, login, registerDonor, loginDonor, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
