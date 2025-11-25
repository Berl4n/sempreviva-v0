import { DonorRegistrationForm } from "@/components/donor-registration-form"

export default function RegisterPage() {
  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <DonorRegistrationForm />
    </div>
  )
}
