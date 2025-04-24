import { ListPartForm } from "./list-part-form"

export default function SellPage() {
  return (
    <div className="flex flex-col items-center justify-center w-full">
    <div className="container py-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold">List Your Part</h1>
          <p className="mt-2 text-muted-foreground">Fill out the details below to list your part for sale</p>
        </div>
        <ListPartForm />
      </div>
    </div>
    </div>
  )
}

