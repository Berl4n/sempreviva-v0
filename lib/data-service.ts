// Data service layer for all CRUD operations
import { getFromStorage, saveToStorage, STORAGE_KEYS } from "./storage"
import type { User, Donor, Donation, DashboardStats } from "./types"

// User operations
export const userService = {
  getAll: (): User[] => {
    return getFromStorage<User[]>(STORAGE_KEYS.USERS) || []
  },

  getById: (id: string): User | null => {
    const users = userService.getAll()
    return users.find((user) => user.id === id) || null
  },

  getByEmail: (email: string): User | null => {
    const users = userService.getAll()
    return users.find((user) => user.email === email) || null
  },

  create: (user: Omit<User, "id" | "createdAt">): User => {
    const users = userService.getAll()
    const newUser: User = {
      ...user,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    }
    users.push(newUser)
    saveToStorage(STORAGE_KEYS.USERS, users)
    return newUser
  },

  update: (id: string, updates: Partial<User>): User | null => {
    const users = userService.getAll()
    const index = users.findIndex((user) => user.id === id)
    if (index === -1) return null

    users[index] = {
      ...users[index],
      ...updates,
    }
    saveToStorage(STORAGE_KEYS.USERS, users)
    return users[index]
  },

  delete: (id: string): boolean => {
    const users = userService.getAll()
    const filtered = users.filter((user) => user.id !== id)
    if (filtered.length === users.length) return false
    saveToStorage(STORAGE_KEYS.USERS, filtered)
    return true
  },
}

// Donor operations
export const donorService = {
  getAll: (): Donor[] => {
    return getFromStorage<Donor[]>(STORAGE_KEYS.DONORS) || []
  },

  getById: (id: string): Donor | null => {
    const donors = donorService.getAll()
    return donors.find((donor) => donor.id === id) || null
  },

  getByCpfCnpj: (cpfCnpj: string): Donor | null => {
    const donors = donorService.getAll()
    return donors.find((donor) => donor.cpfCnpj === cpfCnpj) || null
  },

  getByEmail: (email: string): Donor | null => {
    const donors = donorService.getAll()
    return donors.find((donor) => donor.email === email) || null
  },

  create: (donor: Omit<Donor, "id" | "createdAt" | "updatedAt">): Donor => {
    const donors = donorService.getAll()
    const newDonor: Donor = {
      ...donor,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    donors.push(newDonor)
    saveToStorage(STORAGE_KEYS.DONORS, donors)
    return newDonor
  },

  update: (id: string, updates: Partial<Donor>): Donor | null => {
    const donors = donorService.getAll()
    const index = donors.findIndex((donor) => donor.id === id)
    if (index === -1) return null

    donors[index] = {
      ...donors[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    }
    saveToStorage(STORAGE_KEYS.DONORS, donors)
    return donors[index]
  },

  delete: (id: string): boolean => {
    const donors = donorService.getAll()
    const filtered = donors.filter((donor) => donor.id !== id)
    if (filtered.length === donors.length) return false
    saveToStorage(STORAGE_KEYS.DONORS, filtered)
    return true
  },

  search: (query: string): Donor[] => {
    const donors = donorService.getAll()
    const lowerQuery = query.toLowerCase()
    return donors.filter(
      (donor) =>
        donor.name.toLowerCase().includes(lowerQuery) ||
        donor.cpfCnpj.includes(query) ||
        donor.email.toLowerCase().includes(lowerQuery),
    )
  },
}

// Donation operations
export const donationService = {
  getAll: (): Donation[] => {
    return getFromStorage<Donation[]>(STORAGE_KEYS.DONATIONS) || []
  },

  getById: (id: string): Donation | null => {
    const donations = donationService.getAll()
    return donations.find((donation) => donation.id === id) || null
  },

  create: (donation: Omit<Donation, "id" | "createdAt" | "updatedAt">): Donation => {
    const donations = donationService.getAll()
    const newDonation: Donation = {
      ...donation,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    donations.push(newDonation)
    saveToStorage(STORAGE_KEYS.DONATIONS, donations)
    return newDonation
  },

  update: (id: string, updates: Partial<Donation>): Donation | null => {
    const donations = donationService.getAll()
    const index = donations.findIndex((donation) => donation.id === id)
    if (index === -1) return null

    donations[index] = {
      ...donations[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    }
    saveToStorage(STORAGE_KEYS.DONATIONS, donations)
    return donations[index]
  },

  delete: (id: string): boolean => {
    const donations = donationService.getAll()
    const filtered = donations.filter((donation) => donation.id !== id)
    if (filtered.length === donations.length) return false
    saveToStorage(STORAGE_KEYS.DONATIONS, filtered)
    return true
  },

  getByDonor: (donorId: string): Donation[] => {
    const donations = donationService.getAll()
    return donations.filter((donation) => donation.donorId === donorId)
  },

  getByDateRange: (startDate: string, endDate: string): Donation[] => {
    const donations = donationService.getAll()
    return donations.filter((donation) => donation.date >= startDate && donation.date <= endDate)
  },

  getDashboardStats: (): DashboardStats => {
    const donations = donationService.getAll()
    const donors = donorService.getAll()
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()

    const confirmedDonations = donations.filter((d) => d.status === "confirmed")
    const totalAmount = confirmedDonations.reduce((sum, d) => sum + (d.amount || 0), 0)
    const pendingDonations = donations.filter((d) => d.status === "pending").length

    const thisMonthDonations = confirmedDonations.filter((d) => {
      const donationDate = new Date(d.date)
      return donationDate.getMonth() === currentMonth && donationDate.getFullYear() === currentYear
    })

    const donationsByType: Record<string, number> = {}
    confirmedDonations.forEach((d) => {
      donationsByType[d.type] = (donationsByType[d.type] || 0) + 1
    })

    // Last 6 months data
    const donationsByMonth = []
    for (let i = 5; i >= 0; i--) {
      const date = new Date(currentYear, currentMonth - i, 1)
      const monthDonations = confirmedDonations.filter((d) => {
        const donationDate = new Date(d.date)
        return donationDate.getMonth() === date.getMonth() && donationDate.getFullYear() === date.getFullYear()
      })
      donationsByMonth.push({
        month: date.toLocaleDateString("pt-BR", { month: "short", year: "numeric" }),
        amount: monthDonations.reduce((sum, d) => sum + (d.amount || 0), 0),
        count: monthDonations.length,
      })
    }

    return {
      totalDonations: confirmedDonations.length,
      totalAmount,
      totalDonors: donors.length,
      pendingDonations,
      donationsThisMonth: thisMonthDonations.length,
      amountThisMonth: thisMonthDonations.reduce((sum, d) => sum + (d.amount || 0), 0),
      donationsByType: donationsByType as any,
      donationsByMonth,
    }
  },
}
