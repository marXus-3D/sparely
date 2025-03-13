"use client"

import * as React from "react"
import Image from "next/image"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
import { toast } from "sonner"
import {
  Bell,
  Calendar,
  Car,
  ChevronDown,
  Edit,
  Eye,
  Filter,
  MapPin,
  MoreHorizontal,
  Phone,
  Plus,
  ShieldCheck,
  Star,
  Trash,
} from "lucide-react"

export function ProfileDashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = React.useState("listings");
  const [filterStatus, setFilterStatus] = React.useState("all")
  const [sortBy, setSortBy] = React.useState("newest")

  React.useEffect(() => {
    if (searchParams.get("tab") === "settings") {
      setActiveTab("settings");
    }
  }, [searchParams]);

  // Filter listings based on status
  const filteredListings = React.useMemo(() => {
    if (filterStatus === "all") return mockListings
    return mockListings.filter((listing) => listing.status === filterStatus)
  }, [filterStatus])

  // Sort listings based on selected option
  const sortedListings = React.useMemo(() => {
    return [...filteredListings].sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        case "oldest":
          return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
        case "price-high":
          return Number.parseFloat(b.price) - Number.parseFloat(a.price)
        case "price-low":
          return Number.parseFloat(a.price) - Number.parseFloat(b.price)
        case "views":
          return b.stats.views - a.stats.views
        default:
          return 0
      }
    })
  }, [filteredListings, sortBy])

  const handleDeleteListing = (id: string) => {
    // In a real app, this would call an API to delete the listing
    toast.warning("Listing deleted",{
      description: "Your listing has been permanently removed.",
    })
  }

  const handleToggleStatus = (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "inactive" : "active"
    // In a real app, this would call an API to update the listing status
    toast(`Listing ${newStatus === "active" ? "activated" : "deactivated"}`, {
      description: `Your listing is now ${newStatus}.`,
    })
  }

  const handleSaveProfile = () => {
    toast("Profile updated", {
      description: "Your profile information has been saved.",
    })
  }

  return (
    <div className="space-y-8">
      {/* Profile Header */}
      <div className="flex flex-col gap-6 md:flex-row md:items-start">
        <Card className="flex-1">
          <CardHeader className="flex flex-row items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src="/placeholder.svg?height=64&width=64" alt="Mike's Auto Parts" />
              <AvatarFallback>MA</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle>Mike&apos;s Auto Parts</CardTitle>
              <CardDescription className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5" />
                Los Angeles, CA
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>Member since 2019</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-amber-500" />
                <span>4.8 (56 reviews)</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-green-500" />
                <span>Verified Seller</span>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="outline" className="w-full" onClick={() => setActiveTab("settings")}>
              <Edit className="mr-2 h-4 w-4" />
              Edit Profile
            </Button>
          </CardFooter>
        </Card>

        <Card className="flex-1">
          <CardHeader>
            <CardTitle>Account Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg bg-muted p-3">
                <div className="text-sm font-medium text-muted-foreground">Active Listings</div>
                <div className="mt-1 text-2xl font-bold">
                  {mockListings.filter((l) => l.status === "active").length}
                </div>
              </div>
              <div className="rounded-lg bg-muted p-3">
                <div className="text-sm font-medium text-muted-foreground">Total Views</div>
                <div className="mt-1 text-2xl font-bold">{mockListings.reduce((sum, l) => sum + l.stats.views, 0)}</div>
              </div>
              <div className="rounded-lg bg-muted p-3">
                <div className="text-sm font-medium text-muted-foreground">Inquiries</div>
                <div className="mt-1 text-2xl font-bold">
                  {mockListings.reduce((sum, l) => sum + l.stats.inquiries, 0)}
                </div>
              </div>
              <div className="rounded-lg bg-muted p-3">
                <div className="text-sm font-medium text-muted-foreground">Sold Items</div>
                <div className="mt-1 text-2xl font-bold">{mockListings.filter((l) => l.status === "sold").length}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="listings">My Listings</TabsTrigger>
          <TabsTrigger value="settings">Account Settings</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Listings Tab */}
        <TabsContent value="listings" className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[180px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Listings</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="sold">Sold</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[180px]">
                  <ChevronDown className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="views">Most Viewed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button onClick={() => router.push("/sell")}>
              <Plus className="mr-2 h-4 w-4" />
              Add New Listing
            </Button>
          </div>

          {sortedListings.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sortedListings.map((listing) => (
                <Card key={listing.id} className="overflow-hidden">
                  <div className="relative aspect-video">
                    <Image
                      src={listing.image || "/placeholder.svg"}
                      alt={listing.title}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute right-2 top-2">
                      <Badge
                        className={
                          listing.status === "active"
                            ? "bg-green-500 hover:bg-green-600"
                            : listing.status === "sold"
                              ? "bg-blue-500 hover:bg-blue-600"
                              : "bg-amber-500 hover:bg-amber-600"
                        }
                      >
                        {listing.status === "active" ? "Active" : listing.status === "sold" ? "Sold" : "Inactive"}
                      </Badge>
                    </div>
                  </div>
                  <CardHeader className="p-4 pb-0">
                    <div className="flex items-start justify-between">
                      <CardTitle className="line-clamp-1 text-lg">{listing.title}</CardTitle>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="-mr-2 h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => router.push(`/manage/${listing.id}`)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Listing
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => router.push(`/parts/${listing.id}`)}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Listing
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleToggleStatus(listing.id, listing.status)}>
                            {listing.status === "active" ? (
                              <>
                                <Bell className="mr-2 h-4 w-4" />
                                Deactivate
                              </>
                            ) : (
                              <>
                                <Bell className="mr-2 h-4 w-4" />
                                Activate
                              </>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onSelect={(e) => e.preventDefault()}
                              >
                                <Trash className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This action cannot be undone. This will permanently delete your listing and remove it
                                  from our servers.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDeleteListing(listing.id)}
                                  className="bg-destructive text-destructive-foreground"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <CardDescription className="line-clamp-1 mt-1">
                      {listing.category} • {listing.condition}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-4 pt-2">
                    <div className="flex items-center justify-between">
                      <div className="text-lg font-bold">${listing.price}</div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Eye className="h-4 w-4" />
                        {listing.stats.views} views
                      </div>
                    </div>
                    <div className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      Updated {new Date(listing.updatedAt).toLocaleDateString()}
                    </div>
                  </CardContent>
                  <CardFooter className="p-4 pt-0">
                    <Button variant="outline" className="w-full" onClick={() => router.push(`/manage/${listing.id}`)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Manage Listing
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
              <Car className="h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No listings found</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                You don&apos;t have any {filterStatus !== "all" ? filterStatus : ""} listings yet.
              </p>
              <Button className="mt-4" onClick={() => router.push("/sell")}>
                <Plus className="mr-2 h-4 w-4" />
                Create Your First Listing
              </Button>
            </div>
          )}
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Update your account information and how others see you on the site</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col items-center space-y-4 sm:flex-row sm:items-start sm:space-x-4 sm:space-y-0">
                <Avatar className="h-24 w-24">
                  <AvatarImage src="/placeholder.svg?height=96&width=96" alt="Mike's Auto Parts" />
                  <AvatarFallback>MA</AvatarFallback>
                </Avatar>
                <div className="space-y-2">
                  <div className="space-y-1">
                    <Label htmlFor="avatar">Profile Picture</Label>
                    <Input id="avatar" type="file" />
                  </div>
                  <p className="text-sm text-muted-foreground">JPG, GIF or PNG. Max size of 2MB.</p>
                </div>
              </div>

              <Separator />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Business Name</Label>
                  <Input id="name" defaultValue="Mike's Auto Parts" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input id="email" type="email" defaultValue="mike@autoparts.com" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" defaultValue="+1 (555) 123-4567" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input id="location" defaultValue="Los Angeles, CA" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">About</Label>
                <Input id="bio" defaultValue="Specializing in JDM performance parts since 2005" />
                <p className="text-sm text-muted-foreground">
                  Brief description for your profile. This will be displayed on your public profile.
                </p>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline">Cancel</Button>
              <Button onClick={handleSaveProfile}>Save Changes</Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Account Settings</CardTitle>
              <CardDescription>Manage your account preferences and security</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="current-password">Current Password</Label>
                <Input id="current-password" type="password" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="new-password">New Password</Label>
                  <Input id="new-password" type="password" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm New Password</Label>
                  <Input id="confirm-password" type="password" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                Password must be at least 8 characters and include a number and a special character.
              </p>
            </CardContent>
            <CardFooter>
              <Button className="ml-auto">Update Password</Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Choose how you want to be notified</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Email Notifications</Label>
                    <p className="text-sm text-muted-foreground">Receive emails about your account activity</p>
                  </div>
                  <div>
                    <Select defaultValue="all">
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Select option" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All notifications</SelectItem>
                        <SelectItem value="important">Important only</SelectItem>
                        <SelectItem value="none">None</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>SMS Notifications</Label>
                    <p className="text-sm text-muted-foreground">Receive text messages for inquiries and offers</p>
                  </div>
                  <div>
                    <Select defaultValue="important">
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Select option" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All notifications</SelectItem>
                        <SelectItem value="important">Important only</SelectItem>
                        <SelectItem value="none">None</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-destructive">
            <CardHeader>
              <CardTitle className="text-destructive">Danger Zone</CardTitle>
              <CardDescription>Irreversible actions that affect your account</CardDescription>
            </CardHeader>
            <CardContent>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive">Delete Account</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete your account and remove all your data
                      from our servers.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction className="bg-destructive text-destructive-foreground">
                      Delete Account
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Performance Overview</CardTitle>
              <CardDescription>View statistics about your listings and account activity</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-lg bg-muted p-4">
                  <div className="text-sm font-medium text-muted-foreground">Total Views</div>
                  <div className="mt-1 text-3xl font-bold">1,248</div>
                  <div className="mt-2 text-xs text-green-500">↑ 12% from last month</div>
                </div>
                <div className="rounded-lg bg-muted p-4">
                  <div className="text-sm font-medium text-muted-foreground">Inquiries</div>
                  <div className="mt-1 text-3xl font-bold">36</div>
                  <div className="mt-2 text-xs text-green-500">↑ 8% from last month</div>
                </div>
                <div className="rounded-lg bg-muted p-4">
                  <div className="text-sm font-medium text-muted-foreground">Conversion Rate</div>
                  <div className="mt-1 text-3xl font-bold">2.9%</div>
                  <div className="mt-2 text-xs text-red-500">↓ 1% from last month</div>
                </div>
                <div className="rounded-lg bg-muted p-4">
                  <div className="text-sm font-medium text-muted-foreground">Avg. Response Time</div>
                  <div className="mt-1 text-3xl font-bold">4.2h</div>
                  <div className="mt-2 text-xs text-green-500">↑ 15% faster than last month</div>
                </div>
              </div>

              <div className="mt-8 space-y-4">
                <h3 className="text-lg font-medium">Top Performing Listings</h3>
                <div className="rounded-md border">
                  <div className="grid grid-cols-12 gap-2 border-b p-4 font-medium">
                    <div className="col-span-6">Listing</div>
                    <div className="col-span-2 text-right">Views</div>
                    <div className="col-span-2 text-right">Inquiries</div>
                    <div className="col-span-2 text-right">Conversion</div>
                  </div>
                  {mockListings.slice(0, 5).map((listing, index) => (
                    <div key={listing.id} className="grid grid-cols-12 gap-2 border-b p-4 last:border-0">
                      <div className="col-span-6 flex items-center gap-2">
                        <div className="relative h-10 w-10 overflow-hidden rounded">
                          <Image
                            src={listing.image || "/placeholder.svg"}
                            alt={listing.title}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="line-clamp-1">{listing.title}</div>
                      </div>
                      <div className="col-span-2 text-right">{listing.stats.views}</div>
                      <div className="col-span-2 text-right">{listing.stats.inquiries}</div>
                      <div className="col-span-2 text-right">
                        {((listing.stats.inquiries / listing.stats.views) * 100).toFixed(1)}%
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Seller Rating</CardTitle>
              <CardDescription>Your performance metrics as a seller</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full border-8 border-primary/20">
                  <div className="text-3xl font-bold">4.8</div>
                  <div className="flex items-center">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-4 w-4 ${
                          star <= 4 ? "fill-amber-500 text-amber-500" : "fill-amber-500/30 text-amber-500/30"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="text-xs text-muted-foreground">56 reviews</div>
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-24 text-sm">5 stars</div>
                    <div className="h-2 flex-1 rounded-full bg-muted">
                      <div className="h-2 w-[75%] rounded-full bg-amber-500"></div>
                    </div>
                    <div className="w-10 text-right text-sm">75%</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-24 text-sm">4 stars</div>
                    <div className="h-2 flex-1 rounded-full bg-muted">
                      <div className="h-2 w-[20%] rounded-full bg-amber-500"></div>
                    </div>
                    <div className="w-10 text-right text-sm">20%</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-24 text-sm">3 stars</div>
                    <div className="h-2 flex-1 rounded-full bg-muted">
                      <div className="h-2 w-[5%] rounded-full bg-amber-500"></div>
                    </div>
                    <div className="w-10 text-right text-sm">5%</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-24 text-sm">2 stars</div>
                    <div className="h-2 flex-1 rounded-full bg-muted">
                      <div className="h-2 w-[0%] rounded-full bg-amber-500"></div>
                    </div>
                    <div className="w-10 text-right text-sm">0%</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-24 text-sm">1 star</div>
                    <div className="h-2 flex-1 rounded-full bg-muted">
                      <div className="h-2 w-[0%] rounded-full bg-amber-500"></div>
                    </div>
                    <div className="w-10 text-right text-sm">0%</div>
                  </div>
                </div>
              </div>

              <Separator className="my-6" />

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Recent Reviews</h3>
                <div className="space-y-4">
                  {[
                    {
                      name: "John D.",
                      rating: 5,
                      date: "2024-02-15",
                      comment:
                        "Great seller, fast shipping and the part was exactly as described. Would buy from again!",
                    },
                    {
                      name: "Sarah M.",
                      rating: 4,
                      date: "2024-02-10",
                      comment: "Part was in good condition as advertised. Shipping took a bit longer than expected.",
                    },
                    {
                      name: "Robert K.",
                      rating: 5,
                      date: "2024-01-28",
                      comment:
                        "Excellent communication and the engine was perfectly packaged. Works great in my Supra!",
                    },
                  ].map((review, index) => (
                    <div key={index} className="rounded-lg border p-4">
                      <div className="flex items-center justify-between">
                        <div className="font-medium">{review.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(review.date).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="mt-1 flex items-center">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-4 w-4 ${
                              star <= review.rating ? "fill-amber-500 text-amber-500" : "text-muted-foreground"
                            }`}
                          />
                        ))}
                      </div>
                      <p className="mt-2 text-sm">{review.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

// Mock data for listings
const mockListings = [
  {
    id: "toyota-2jz-engine",
    title: "Toyota 2JZ-GTE Engine",
    category: "Engine",
    condition: "Used",
    price: "6500",
    status: "active",
    image: "/placeholder.svg?height=300&width=400&text=2JZ+Engine",
    updatedAt: "2024-02-15T12:00:00Z",
    stats: {
      views: 342,
      inquiries: 15,
    },
  },
  {
    id: "nissan-rb26-engine",
    title: "Nissan RB26DETT Skyline Engine",
    category: "Engine",
    condition: "Used",
    price: "7200",
    status: "active",
    image: "/placeholder.svg?height=300&width=400&text=RB26+Engine",
    updatedAt: "2024-02-10T12:00:00Z",
    stats: {
      views: 289,
      inquiries: 12,
    },
  },
  {
    id: "bmw-m3-suspension",
    title: "BMW M3 E46 Suspension Kit",
    category: "Suspension",
    condition: "New",
    price: "1200",
    status: "active",
    image: "/placeholder.svg?height=300&width=400&text=M3+Suspension",
    updatedAt: "2024-02-05T12:00:00Z",
    stats: {
      views: 156,
      inquiries: 4,
    },
  },
  {
    id: "honda-k20-engine",
    title: "Honda K20A Type R Engine",
    category: "Engine",
    condition: "Used",
    price: "3800",
    status: "sold",
    image: "/placeholder.svg?height=300&width=400&text=K20+Engine",
    updatedAt: "2024-01-25T12:00:00Z",
    stats: {
      views: 210,
      inquiries: 8,
    },
  },
  {
    id: "toyota-supra-wheels",
    title: "Toyota Supra MK4 OEM Wheels",
    category: "Wheels",
    condition: "Used",
    price: "850",
    status: "inactive",
    image: "/placeholder.svg?height=300&width=400&text=Supra+Wheels",
    updatedAt: "2024-01-20T12:00:00Z",
    stats: {
      views: 98,
      inquiries: 2,
    },
  },
  {
    id: "subaru-sti-brakes",
    title: "Subaru STI Brembo Brake Kit",
    category: "Brakes",
    condition: "Used",
    price: "950",
    status: "active",
    image: "/placeholder.svg?height=300&width=400&text=STI+Brakes",
    updatedAt: "2024-01-15T12:00:00Z",
    stats: {
      views: 153,
      inquiries: 5,
    },
  },
]

