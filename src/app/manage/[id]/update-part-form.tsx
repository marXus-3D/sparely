"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
} from "@/components/ui/alert-dialog";
import { Camera, Clock, Loader2, Save, Trash, X } from "lucide-react";
import { toast } from "sonner";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { auth } from "@/firebase-config";

// Define a comprehensive Part type
interface Part {
  _id: string;
  title: string;
  condition: string;
  images: string[];
  category: string;
  price: number;
  description: string;
  make: string;
  model: string;
  year: number;
  location: string;
  phone: string;
  status: string;
  specifications: { name: string; value: string }[];
  features: string[];
  compatibility: {
    make: string;
    model: string;
    yearFrom: string;
    yearTo: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

const formSchema = z.object({
  title: z.string().min(10, "Title must be at least 10 characters"),
  condition: z.string().min(1, "Please select a condition"),
  category: z.string().min(1, "Please select a category"),
  price: z.string().min(1, "Please enter a price"),
  description: z.string().min(50, "Description must be at least 50 characters"),
  make: z.string().min(1, "Please select a make"),
  model: z.string().min(1, "Please select a model"),
  year: z.string().min(4, "Please select a year"),
  location: z.string().min(1, "Please enter your location"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  status: z.string(),
  specifications: z.array(
    z.object({
      name: z.string().min(1, "Name is required"),
      value: z.string().min(1, "Value is required"),
    })
  ),
  features: z.array(z.string().min(1, "Feature cannot be empty")),
  compatibility: z.array(
    z.object({
      make: z.string().min(1, "Make is required"),
      model: z.string().min(1, "Model is required"),
      yearFrom: z.string().min(1, "Start year is required"),
      yearTo: z.string().min(1, "End year is required"),
    })
  ),
});

export function UpdatePartForm({ part }: { part: Part }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState("details");
  const [images, setImages] = React.useState<string[]>(part.images);
  const [uploading, setUploading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [newSpec, setNewSpec] = React.useState({ name: "", value: "" });
  const [newFeature, setNewFeature] = React.useState("");
  const [newCompatibility, setNewCompatibility] = React.useState({
    make: "",
    model: "",
    yearFrom: "",
    yearTo: "",
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: part.title,
      condition: part.condition,
      category: part.category,
      price: String(part.price),
      description: part.description,
      make: part.make,
      model: part.model,
      year: String(part.year),
      location: part.location,
      phone: part.phone,
      status: part.status,
      specifications: part.specifications,
      features: part.features,
      compatibility: part.compatibility,
    },
  });

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = event.target.files;
    if (files) {
      setUploading(true);
      const storage = getStorage();
      try {
        const uploadPromises = Array.from(files).map(async (file) => {
          const storageRef = ref(storage, `parts/${file.name}_${Date.now()}`);
          await uploadBytes(storageRef, file);
          return await getDownloadURL(storageRef);
        });
        const urls = await Promise.all(uploadPromises);
        setImages((prev) => [...prev, ...urls]);
      } catch (error) {
        console.error("Upload error:", error);
        toast.error("Image upload failed.");
      } finally {
        setUploading(false);
      }
    }
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setSaving(true);
    toast.info("Saving changes...");

    const payload = {
      ...values,
      images,
      price: Number(values.price),
      year: Number(values.year),
    };

    try {
      const user = auth.currentUser;
      if (!user) throw new Error("You must be logged in to update a part.");
      const token = await user.getIdToken();

      const res = await fetch(
        `https://sparely.onrender.com/api/parts/${part._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            uid: user.uid,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        throw new Error(await res.text());
      }

      toast.success("Part updated successfully!");
      router.refresh(); // Refresh server components
    } catch (error) {
      console.error("Error updating part:", error);
      toast.error("Failed to update part.", {
        description: (error as Error).message,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    toast.info("Deleting part...");
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("You must be logged in to delete a part.");
      const token = await user.getIdToken();

      const res = await fetch(
        `https://sparely.onrender.com/api/parts/${part._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            uid: user.uid,
          },
        }
      );

      if (!res.ok) {
        throw new Error(await res.text());
      }

      toast.success("Part deleted successfully!");
      router.push("/profile"); // Redirect to profile page after deletion
    } catch (error) {
      console.error("Error deleting part:", error);
      toast.error("Failed to delete part.", {
        description: (error as Error).message,
      });
    }
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                <Clock className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Listed on {new Date(part.createdAt).toLocaleDateString()}
                </p>
                <p className="text-sm text-muted-foreground">
                  Last updated {new Date(part.updatedAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Trash className="mr-2 h-4 w-4" />
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete
                      your listing and remove it from our servers.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDelete}
                      className="bg-destructive text-destructive-foreground"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
              <Button
                variant="default"
                size="sm"
                onClick={form.handleSubmit(onSubmit)}
                disabled={saving}
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="images">Images</TabsTrigger>
          <TabsTrigger value="specs">Specifications</TabsTrigger>
          <TabsTrigger value="compatibility">Compatibility</TabsTrigger>
        </TabsList>

        <Form {...form}>
          <form
            className="space-y-8 pt-6"
            onSubmit={(e) => e.preventDefault()}
          >
            <TabsContent value="details" className="mt-0 space-y-6">
              <div className="grid gap-6">
                <div className="flex items-center justify-between">
                  <Label htmlFor="status">Listing Status</Label>
                  <div className="flex items-center gap-2">
                    <FormField
                      control={form.control}
                      name="status"
                      render={({ field }) => (
                        <FormItem className="flex items-center gap-2 space-y-0">
                          <FormControl>
                            <Switch
                              checked={field.value === "active"}
                              onCheckedChange={(checked) =>
                                field.onChange(checked ? "active" : "inactive")
                              }
                            />
                          </FormControl>
                          <span className="text-sm font-medium">
                            {field.value === "active" ? "Active" : "Inactive"}
                          </span>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="condition"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Condition</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select condition" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="new">New</SelectItem>
                            <SelectItem value="used">Used</SelectItem>
                            <SelectItem value="refurbished">
                              Refurbished
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="engine">Engine</SelectItem>
                            <SelectItem value="transmission">
                              Transmission
                            </SelectItem>
                            <SelectItem value="suspension">
                              Suspension
                            </SelectItem>
                            <SelectItem value="brakes">Brakes</SelectItem>
                            <SelectItem value="body">Body Parts</SelectItem>
                            <SelectItem value="interior">Interior</SelectItem>
                            <SelectItem value="electrical">
                              Electrical
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea className="min-h-[150px]" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-4 sm:grid-cols-3">
                  <FormField
                    control={form.control}
                    name="make"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Make</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select make" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="toyota">Toyota</SelectItem>
                            <SelectItem value="honda">Honda</SelectItem>
                            <SelectItem value="nissan">Nissan</SelectItem>
                            <SelectItem value="bmw">BMW</SelectItem>
                            <SelectItem value="mercedes">Mercedes</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="model"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Model</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select model" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="supra">Supra</SelectItem>
                            <SelectItem value="civic">Civic</SelectItem>
                            <SelectItem value="skyline">Skyline</SelectItem>
                            <SelectItem value="m3">M3</SelectItem>
                            <SelectItem value="c63">C63</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="year"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Year</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select year" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {Array.from({ length: 30 }, (_, i) => (
                              <SelectItem
                                key={2024 - i}
                                value={(2024 - i).toString()}
                              >
                                {2024 - i}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Location</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="images" className="mt-0 space-y-6">
              <div className="grid gap-4">
                <div
                  className={cn(
                    "relative flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center",
                    "hover:bg-muted/50 cursor-pointer"
                  )}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="flex flex-col items-center gap-2">
                    <Camera className="h-8 w-8 text-muted-foreground" />
                    <p className="text-sm font-medium">Upload Images</p>
                    <p className="text-xs text-muted-foreground">
                      Upload up to 10 images of your part
                    </p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </div>
                {uploading && (
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Uploading...</span>
                  </div>
                )}
                {images.length > 0 ? (
                  <div className="grid gap-4 sm:grid-cols-3">
                    {images.map((image, index) => (
                      <div key={index} className="relative aspect-square">
                        <Image
                          src={image || "/placeholder.svg"}
                          alt={`Part image ${index + 1}`}
                          fill
                          className="rounded-lg object-cover"
                          unoptimized={image.includes("placehold")}
                        />
                        <Button
                          type="button"
                          size="icon"
                          variant="destructive"
                          className="absolute right-2 top-2"
                          onClick={() => removeImage(index)}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                        {index === 0 && (
                          <Badge className="absolute left-2 top-2">
                            Primary
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed p-8 text-center">
                    <p className="text-sm text-muted-foreground">
                      No images uploaded yet
                    </p>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="specs" className="mt-0 space-y-6">
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Specifications</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        placeholder="Name"
                        value={newSpec.name}
                        onChange={(e) =>
                          setNewSpec({ ...newSpec, name: e.target.value })
                        }
                        className="w-[150px]"
                      />
                      <Input
                        placeholder="Value"
                        value={newSpec.value}
                        onChange={(e) =>
                          setNewSpec({ ...newSpec, value: e.target.value })
                        }
                        className="w-[150px]"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (newSpec.name && newSpec.value) {
                            form.setValue("specifications", [
                              ...(form.getValues("specifications") || []),
                              newSpec,
                            ]);
                            setNewSpec({ name: "", value: "" });
                          }
                        }}
                      >
                        Add
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {form.watch("specifications")?.map((spec, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between rounded-lg border p-2"
                      >
                        <div className="grid grid-cols-2 gap-4">
                          <span className="font-medium">{spec.name}</span>
                          <span>{spec.value}</span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            const specs = form.getValues("specifications");
                            specs.splice(index, 1);
                            form.setValue("specifications", specs);
                          }}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Features</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        placeholder="Add a feature"
                        value={newFeature}
                        onChange={(e) => setNewFeature(e.target.value)}
                        className="w-[300px]"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (newFeature) {
                            form.setValue("features", [
                              ...(form.getValues("features") || []),
                              newFeature,
                            ]);
                            setNewFeature("");
                          }
                        }}
                      >
                        Add
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {form.watch("features")?.map((feature, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between rounded-lg border p-2"
                      >
                        <span>{feature}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            const features = form.getValues("features");
                            features.splice(index, 1);
                            form.setValue("features", features);
                          }}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="compatibility" className="mt-0 space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Vehicle Compatibility</Label>
                  <div className="flex flex-wrap items-center gap-2">
                    <Select
                      value={newCompatibility.make}
                      onValueChange={(value) =>
                        setNewCompatibility({
                          ...newCompatibility,
                          make: value,
                          model: "",
                        })
                      }
                    >
                      <SelectTrigger className="w-[120px]">
                        <SelectValue placeholder="Make" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="toyota">Toyota</SelectItem>
                        <SelectItem value="honda">Honda</SelectItem>
                        <SelectItem value="nissan">Nissan</SelectItem>
                        <SelectItem value="bmw">BMW</SelectItem>
                        <SelectItem value="mercedes">Mercedes</SelectItem>
                        <SelectItem value="lexus">Lexus</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select
                      value={newCompatibility.model}
                      onValueChange={(value) =>
                        setNewCompatibility({
                          ...newCompatibility,
                          model: value,
                        })
                      }
                      disabled={!newCompatibility.make}
                    >
                      <SelectTrigger className="w-[120px]">
                        <SelectValue placeholder="Model" />
                      </SelectTrigger>
                      <SelectContent>
                        {newCompatibility.make === "toyota" && (
                          <>
                            <SelectItem value="supra">Supra</SelectItem>
                            <SelectItem value="camry">Camry</SelectItem>
                            <SelectItem value="corolla">Corolla</SelectItem>
                            <SelectItem value="aristo">Aristo</SelectItem>
                          </>
                        )}
                        {newCompatibility.make === "honda" && (
                          <>
                            <SelectItem value="civic">Civic</SelectItem>
                            <SelectItem value="accord">Accord</SelectItem>
                            <SelectItem value="crv">CR-V</SelectItem>
                          </>
                        )}
                        {newCompatibility.make === "nissan" && (
                          <>
                            <SelectItem value="skyline">Skyline</SelectItem>
                            <SelectItem value="silvia">Silvia</SelectItem>
                            <SelectItem value="350z">350Z</SelectItem>
                          </>
                        )}
                        {newCompatibility.make === "bmw" && (
                          <>
                            <SelectItem value="m3">M3</SelectItem>
                            <SelectItem value="m5">M5</SelectItem>
                            <SelectItem value="330i">330i</SelectItem>
                          </>
                        )}
                        {newCompatibility.make === "mercedes" && (
                          <>
                            <SelectItem value="c63">C63</SelectItem>
                            <SelectItem value="e55">E55</SelectItem>
                            <SelectItem value="sl55">SL55</SelectItem>
                          </>
                        )}
                        {newCompatibility.make === "lexus" && (
                          <>
                            <SelectItem value="gs300">GS300</SelectItem>
                            <SelectItem value="is300">IS300</SelectItem>
                            <SelectItem value="sc300">SC300</SelectItem>
                          </>
                        )}
                      </SelectContent>
                    </Select>
                    <Select
                      value={newCompatibility.yearFrom}
                      onValueChange={(value) =>
                        setNewCompatibility({
                          ...newCompatibility,
                          yearFrom: value,
                        })
                      }
                    >
                      <SelectTrigger className="w-[100px]">
                        <SelectValue placeholder="From" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from({ length: 30 }, (_, i) => (
                          <SelectItem
                            key={2024 - i}
                            value={(2024 - i).toString()}
                          >
                            {2024 - i}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select
                      value={newCompatibility.yearTo}
                      onValueChange={(value) =>
                        setNewCompatibility({
                          ...newCompatibility,
                          yearTo: value,
                        })
                      }
                    >
                      <SelectTrigger className="w-[100px]">
                        <SelectValue placeholder="To" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from({ length: 30 }, (_, i) => (
                          <SelectItem
                            key={2024 - i}
                            value={(2024 - i).toString()}
                          >
                            {2024 - i}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (
                          newCompatibility.make &&
                          newCompatibility.model &&
                          newCompatibility.yearFrom &&
                          newCompatibility.yearTo
                        ) {
                          form.setValue("compatibility", [
                            ...(form.getValues("compatibility") || []),
                            newCompatibility,
                          ]);
                          setNewCompatibility({
                            make: "",
                            model: "",
                            yearFrom: "",
                            yearTo: "",
                          });
                        }
                      }}
                    >
                      Add
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  {form.watch("compatibility")?.map((comp, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between rounded-lg border p-2"
                    >
                      <div className="grid grid-cols-3 gap-4">
                        <span className="font-medium capitalize">
                          {comp.make}
                        </span>
                        <span className="capitalize">{comp.model}</span>
                        <span>
                          ({comp.yearFrom} - {comp.yearTo})
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const compatibility =
                            form.getValues("compatibility");
                          compatibility.splice(index, 1);
                          form.setValue("compatibility", compatibility);
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>
          </form>
        </Form>
      </Tabs>
    </div>
  );
}
