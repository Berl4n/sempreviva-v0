"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { donationService } from "@/lib/data-service"
import { useToast } from "@/hooks/use-toast"
import { Heart, DollarSign, Package, Wrench } from "lucide-react"
import type { Donor } from "@/lib/types"

interface DonorDonationDialogProps {
  donor: Donor
  onSuccess?: () => void
}

export function DonorDonationDialog({ donor, onSuccess }: DonorDonationDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    type: "money" as "money" | "goods" | "services",
    amount: "",
    description: "",
    paymentMethod: "pix" as "pix" | "credit_card" | "bank_transfer" | "cash" | "check",
    quantity: "",
    unit: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Generate receipt number
      const existingDonations = donationService.getAll()
      const receiptNumber = `REC-${Date.now()}-${existingDonations.length + 1}`

      // Create donation
      donationService.create({
        donorId: donor.id,
        type: formData.type,
        amount: formData.type === "money" ? Number.parseFloat(formData.amount) : undefined,
        description: formData.description,
        date: new Date().toISOString().split("T")[0],
        receiptNumber,
        status: "pending",
        paymentMethod: formData.type === "money" ? formData.paymentMethod : undefined,
        quantity: formData.type !== "money" ? Number.parseInt(formData.quantity) : undefined,
        unit: formData.type !== "money" ? formData.unit : undefined,
      })

      toast({
        title: "Doação registrada!",
        description: "Sua doação foi registrada e está aguardando confirmação da ONG.",
      })

      setOpen(false)
      setFormData({
        type: "money",
        amount: "",
        description: "",
        paymentMethod: "pix",
        quantity: "",
        unit: "",
      })
      onSuccess?.()
    } catch (error) {
      toast({
        title: "Erro ao registrar doação",
        description: "Ocorreu um erro ao registrar sua doação. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="gap-2">
          <Heart className="h-5 w-5" />
          Fazer uma Doação
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Registrar Nova Doação</DialogTitle>
          <DialogDescription>Preencha os dados da sua doação</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Donation Type */}
          <div className="space-y-3">
            <Label>Tipo de Doação</Label>
            <RadioGroup
              value={formData.type}
              onValueChange={(value: any) => setFormData({ ...formData, type: value })}
              className="grid grid-cols-3 gap-4"
            >
              <div>
                <RadioGroupItem value="money" id="money" className="peer sr-only" />
                <Label
                  htmlFor="money"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                >
                  <DollarSign className="mb-3 h-6 w-6" />
                  <span className="text-sm font-medium">Dinheiro</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem value="goods" id="goods" className="peer sr-only" />
                <Label
                  htmlFor="goods"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                >
                  <Package className="mb-3 h-6 w-6" />
                  <span className="text-sm font-medium">Bens</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem value="services" id="services" className="peer sr-only" />
                <Label
                  htmlFor="services"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                >
                  <Wrench className="mb-3 h-6 w-6" />
                  <span className="text-sm font-medium">Serviços</span>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Money-specific fields */}
          {formData.type === "money" && (
            <>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="amount">
                    Valor <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="paymentMethod">
                    Forma de Pagamento <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.paymentMethod}
                    onValueChange={(value: any) => setFormData({ ...formData, paymentMethod: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pix">PIX</SelectItem>
                      <SelectItem value="credit_card">Cartão de Crédito</SelectItem>
                      <SelectItem value="bank_transfer">Transferência Bancária</SelectItem>
                      <SelectItem value="cash">Dinheiro</SelectItem>
                      <SelectItem value="check">Cheque</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </>
          )}

          {/* Goods/Services-specific fields */}
          {formData.type !== "money" && (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="quantity">
                  Quantidade <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="quantity"
                  type="number"
                  placeholder="1"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="unit">
                  Unidade <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="unit"
                  placeholder="Ex: caixas, unidades, horas"
                  value={formData.unit}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  required
                />
              </div>
            </div>
          )}

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">
              Descrição <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="description"
              placeholder={
                formData.type === "money"
                  ? "Descreva o motivo ou destino da doação"
                  : formData.type === "goods"
                    ? "Descreva os bens doados (ex: alimentos, roupas, materiais)"
                    : "Descreva o serviço oferecido"
              }
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              required
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={loading}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Registrando..." : "Registrar Doação"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
