// Core type definitions for the donation management system

export type UserRole = "admin" | "operator" | "viewer"

export interface User {
  id: string
  name: string
  email: string
  password: string
  role: UserRole
  createdAt: string
}

export interface Donor {
  id: string
  name: string
  cpfCnpj: string
  email: string
  phone: string
  address: string
  city: string
  state: string
  zipCode: string
  category: "individual" | "company"
  password?: string
  userId?: string
  createdAt: string
  updatedAt: string
}

export type DonationType = "money" | "goods" | "services"
export type PaymentMethod = "cash" | "pix" | "bank_transfer" | "credit_card" | "check"
export type DonationStatus = "pending" | "confirmed" | "cancelled"

export interface Donation {
  id: string
  donorId: string
  donorName: string
  type: DonationType
  amount?: number
  description: string
  paymentMethod?: PaymentMethod
  status: DonationStatus
  receiptNumber: string
  date: string
  notes?: string
  createdBy: string
  createdAt: string
  updatedAt: string
}

export interface DashboardStats {
  totalDonations: number
  totalAmount: number
  totalDonors: number
  pendingDonations: number
  donationsThisMonth: number
  amountThisMonth: number
  donationsByType: Record<DonationType, number>
  donationsByMonth: Array<{ month: string; amount: number; count: number }>
}
