import { TermsAndConditions } from "./terms-content"

export default function TermsPage() {
  return (
    <div className="container py-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold">Terms and Conditions</h1>
          <p className="mt-2 text-muted-foreground">Last updated: February 28, 2024</p>
        </div>
        <TermsAndConditions />
      </div>
    </div>
  )
}

