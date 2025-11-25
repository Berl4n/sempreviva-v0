"use client"

import type { Donation, Donor } from "./types"

// Mock email service - In production, this would integrate with a real email service
export function sendDonationReceiptEmail(donation: Donation, donor: Donor): Promise<boolean> {
  return new Promise((resolve) => {
    // Simulate email sending delay
    setTimeout(() => {
      console.log("[Email Service] Sending receipt email:", {
        to: donor.email,
        subject: `Recibo de Doação - ${donation.receiptNumber}`,
        donorName: donor.name,
        amount: donation.amount,
        date: donation.date,
      })

      // In a real implementation, this would call an API route that sends the email
      // For now, we'll just return success
      resolve(true)
    }, 1000)
  })
}

export function generateEmailBody(donation: Donation, donor: Donor): string {
  const formattedAmount = donation.amount
    ? new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
      }).format(donation.amount)
    : "N/A"

  const types: Record<string, string> = {
    money: "Doação em Dinheiro",
    goods: "Doação de Bens",
    services: "Doação de Serviços",
  }

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .header { background-color: #228B22; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .info-box { background-color: #f5f5f5; padding: 15px; margin: 15px 0; border-radius: 5px; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Sempreviva</h1>
        <p>Organização Não Governamental</p>
      </div>
      <div class="content">
        <h2>Recibo de Doação</h2>
        <p>Olá ${donor.name},</p>
        <p>Agradecemos imensamente pela sua generosa doação! Este email confirma o recebimento da sua contribuição.</p>
        
        <div class="info-box">
          <h3>Detalhes da Doação</h3>
          <p><strong>Recibo Nº:</strong> ${donation.receiptNumber}</p>
          <p><strong>Data:</strong> ${new Date(donation.date).toLocaleDateString("pt-BR")}</p>
          <p><strong>Tipo:</strong> ${types[donation.type]}</p>
          ${donation.amount ? `<p><strong>Valor:</strong> ${formattedAmount}</p>` : ""}
          <p><strong>Descrição:</strong> ${donation.description}</p>
        </div>
        
        <p>Sua contribuição faz toda a diferença no trabalho que realizamos. Obrigado por acreditar em nossa missão!</p>
        
        <p>Atenciosamente,<br>Equipe Sempreviva</p>
      </div>
      <div class="footer">
        <p>Este é um email automático. Por favor, não responda.</p>
        <p>© ${new Date().getFullYear()} Sempreviva - Todos os direitos reservados</p>
      </div>
    </body>
    </html>
  `
}
