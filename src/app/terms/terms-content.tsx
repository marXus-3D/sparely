"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Printer, ScrollText } from "lucide-react"

export function TermsAndConditions() {
  const router = useRouter()
  const [activeSection, setActiveSection] = React.useState("introduction")

  const handleScroll = () => {
    const sections = document.querySelectorAll("[data-section]")
    let current = ""

    sections.forEach((section) => {
      const element = section as HTMLElement
      const rect = element.getBoundingClientRect()
      if (rect.top <= 100) {
        current = element.dataset.section || ""
      }
    })

    if (current) {
      setActiveSection(current)
    }
  }

  React.useEffect(() => {
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, []) // Removed handleScroll from dependencies

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
      {/* Table of Contents - Fixed on Desktop */}
      <div className="hidden lg:block">
        <div className="sticky top-24 space-y-4">
          <div className="font-semibold">Table of Contents</div>
          <ScrollArea className="h-[calc(100vh-200px)]">
            <div className="space-y-2 pr-4">
              {sections.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className={`block rounded-md px-3 py-2 text-sm transition-colors hover:bg-muted ${
                    activeSection === section.id ? "bg-muted" : ""
                  }`}
                >
                  {section.title}
                </a>
              ))}
            </div>
          </ScrollArea>
          <Button variant="outline" className="w-full" onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Print
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="space-y-8">
        <Alert>
          <ScrollText className="h-4 w-4" />
          <AlertDescription>Please read these terms and conditions carefully before using Sparely.</AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle>Agreement to Terms</CardTitle>
            <CardDescription>
              By accessing or using Sparely, you agree to be bound by these Terms and Conditions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {sections.map((section) => (
                <AccordionItem key={section.id} value={section.id}>
                  <AccordionTrigger>
                    <div className="flex items-center gap-2">
                      {section.title}
                      {section.badge && (
                        <Badge variant="secondary" className="ml-2">
                          {section.badge}
                        </Badge>
                      )}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div
                      id={section.id}
                      data-section={section.id}
                      className="prose prose-sm max-w-none dark:prose-invert"
                    >
                      {section.content}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
          <CardFooter className="flex-col space-y-2">
            <Separator className="my-4" />
            {/* <div className="flex w-full flex-col gap-4 sm:flex-row sm:justify-between">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive">Decline Terms</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      By declining these terms, you will not be able to use Sparely&apos;s services. You will be
                      redirected to the homepage.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => router.push("/")}>Decline & Exit</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
              <Button onClick={() => router.push("/")}>Accept Terms</Button>
            </div> */}
            <p className="text-center text-sm text-muted-foreground">
              By using &quot;Sparely&copy;&quot;, you agree to our Terms of Service and Privacy Policy.
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}

const sections = [
  {
    id: "introduction",
    title: "Introduction",
    content: (
      <div className="space-y-4">
        <p>
          Welcome to Sparely. These terms and conditions outline the rules and regulations for the use of our website
          and services.
        </p>
        <p>
          By accessing this website, we assume you accept these terms and conditions in full. Do not continue to use
          Sparely if you do not accept all of the terms and conditions stated on this page.
        </p>
      </div>
    ),
  },
  {
    id: "definitions",
    title: "Definitions",
    content: (
      <div className="space-y-4">
        <p>The following terminology applies to these Terms and Conditions:</p>
        <ul className="list-inside list-disc space-y-2">
          <li>
            &quot;User,&quot; &quot;You,&quot; and &quot;Your&quot; refers to you, the person accessing this website and
            accepting these terms and conditions.
          </li>
          <li>
            &quot;The Company,&quot; &quot;Ourselves,&quot; &quot;We,&quot; &quot;Our,&quot; and &quot;Us,&quot; refers
            to Sparely.
          </li>
          <li>&quot;Party,&quot; &quot;Parties,&quot; or &quot;Us,&quot; refers to both the User and ourselves.</li>
        </ul>
      </div>
    ),
  },
  {
    id: "user-responsibilities",
    title: "User Responsibilities",
    badge: "Important",
    content: (
      <div className="space-y-4">
        <p>As a user of Sparely, you agree to:</p>
        <ul className="list-inside list-disc space-y-2">
          <li>Provide accurate and complete information when listing parts</li>
          <li>Maintain the confidentiality of your account credentials</li>
          <li>Not engage in fraudulent or deceptive practices</li>
          <li>Not list counterfeit or stolen parts</li>
          <li>Comply with all applicable laws and regulations</li>
        </ul>
      </div>
    ),
  },
  {
    id: "listing-policies",
    title: "Listing Policies",
    content: (
      <div className="space-y-4">
        <p>When listing parts on Sparely, sellers must:</p>
        <ul className="list-inside list-disc space-y-2">
          <li>Accurately describe the condition of the part</li>
          <li>Include clear photos of the actual part being sold</li>
          <li>Specify compatibility information</li>
          <li>Set fair and transparent pricing</li>
          <li>Respond to buyer inquiries in a timely manner</li>
        </ul>
      </div>
    ),
  },
  {
    id: "privacy",
    title: "Privacy Policy",
    content: (
      <div className="space-y-4">
        <p>
          Your privacy is important to us. Our Privacy Policy explains how we collect, use, and protect your personal
          information.
        </p>
        <p>We collect information including but not limited to:</p>
        <ul className="list-inside list-disc space-y-2">
          <li>Contact information</li>
          <li>Location data</li>
          <li>Transaction history</li>
          <li>Device information</li>
        </ul>
      </div>
    ),
  },
  {
    id: "liability",
    title: "Liability",
    badge: "Legal",
    content: (
      <div className="space-y-4">
        <p>Sparely serves as a platform connecting buyers and sellers. We are not responsible for:</p>
        <ul className="list-inside list-disc space-y-2">
          <li>The quality or condition of parts sold through our platform</li>
          <li>Disputes between buyers and sellers</li>
          <li>Installation or fitment issues</li>
          <li>Shipping damages or delays</li>
        </ul>
      </div>
    ),
  },
  {
    id: "termination",
    title: "Account Termination",
    content: (
      <div className="space-y-4">
        <p>We may terminate or suspend your account if you:</p>
        <ul className="list-inside list-disc space-y-2">
          <li>Violate these terms and conditions</li>
          <li>Engage in fraudulent activity</li>
          <li>Provide false information</li>
          <li>Abuse our platform or other users</li>
        </ul>
      </div>
    ),
  },
  {
    id: "contact",
    title: "Contact Information",
    content: (
      <div className="space-y-4">
        <p>If you have any questions about these Terms and Conditions, please contact us:</p>
        <ul className="list-inside list-disc space-y-2">
          <li>Email: support@sparely.com</li>
          <li>Phone: 1-800-SPARELY</li>
          <li>Address: 123 Auto Parts Lane, Car City, CC 12345</li>
        </ul>
      </div>
    ),
  },
]

