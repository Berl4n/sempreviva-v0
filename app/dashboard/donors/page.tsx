"use client"

import { useState, useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DonorFormDialog } from "@/components/donor-form-dialog"
import { DonorsTable } from "@/components/donors-table"
import { donorService } from "@/lib/data-service"
import { Plus, Search } from "lucide-react"
import type { Donor } from "@/lib/types"

export default function DonorsPage() {
  const [donors, setDonors] = useState<Donor[]>([])
  const [filteredDonors, setFilteredDonors] = useState<Donor[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const loadDonors = () => {
    const allDonors = donorService.getAll()
    setDonors(allDonors)
    setFilteredDonors(allDonors)
  }

  useEffect(() => {
    loadDonors()
  }, [])

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredDonors(donors)
    } else {
      const results = donorService.search(searchQuery)
      setFilteredDonors(results)
    }
  }, [searchQuery, donors])

  return (
    <ProtectedRoute>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Doadores</h1>
          <p className="text-muted-foreground mt-2">Gerencie o cadastro de doadores da organização</p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
              <div>
                <CardTitle>Lista de Doadores</CardTitle>
                <CardDescription>{donors.length} doador(es) cadastrado(s)</CardDescription>
              </div>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Novo Doador
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome, CPF/CNPJ ou email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <DonorsTable donors={filteredDonors} onUpdate={loadDonors} />
          </CardContent>
        </Card>

        <DonorFormDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} onSuccess={loadDonors} />
      </div>
    </ProtectedRoute>
  )
}
