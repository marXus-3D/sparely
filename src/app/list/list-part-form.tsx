"use client";

import * as React from "react";
import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "next/navigation";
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
import {
  Camera,
  Check,
  ChevronRight,
  Loader2,
  MapPin,
  Trash,
  X,
} from "lucide-react";
import { Label } from "@/components/ui/label";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { auth } from "@/firebase-config";

const formSchema = z.object({
  title: z.string().min(10, "Title must be at least 10 characters"),
  condition: z.string().min(1, "Please select a condition"),
  category: z.string().min(1, "Please select a category"),
  price: z.string().min(1, "Please enter a price"),
  description: z.string().min(50, "Description must be at least 50 characters"),
  make: z.string().min(1, "Please select a make"),
  model: z.string().min(1, "Please select a model"),
  year: z.string().min(1, "Please select a year"),
  location: z.string().min(1, "Please enter your location"),
  phone: z.string().min(10, "Please enter a valid phone number"),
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

export function ListPartForm() {
    const router = useRouter();
  const [step, setStep] = React.useState(1);
  const [images, setImages] = React.useState<string[]>([]);
  const [uploading, setUploading] = React.useState(false);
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
      title: "",
      condition: "",
      category: "",
      price: "",
      description: "",
      make: "",
      model: "",
      year: "",
      location: "",
      phone: "",
      specifications: [],
      features: [],
      compatibility: [],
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
      } finally {
        setUploading(false);
      }
    }
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const nextStep = () => {
    if (step === 1 && images.length === 0) {
      alert("Please upload at least one image");
      return;
    }
    setStep(step + 1);
  };

  const prevStep = () => {
    setStep(step - 1);
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    // Group compatibility entries by make & format them as required.
    const compatibilityGroup = values.compatibility.reduce((acc, comp) => {
      const key = comp.make;
      const modelStr = `${comp.model} (${comp.yearFrom}-${comp.yearTo})`;
      if (acc[key]) {
        acc[key].push(modelStr);
      } else {
        acc[key] = [modelStr];
      }
      return acc;
    }, {} as Record<string, string[]>);

    const compatibilityFormatted = Object.entries(compatibilityGroup).map(
      ([make, models]) => ({
        make,
        models,
      })
    );

    // Build the payload according to the provided schema.
    const payload = {
      title: values.title,
      condition: values.condition,
      category: values.category,
      description: values.description,
      price: Number(values.price),
      make: values.make,
      model: values.model,
      year: Number(values.year),
      location: values.location,
      specifications: values.specifications,
      compatibility: compatibilityFormatted,
      features: values.features,
      images, // from component state
      phone: values.phone,
    };

    try {
      const user = auth.currentUser;
      const res = await fetch("https://sparely.onrender.com/api/parts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${await user?.getIdToken()}`,
          uid: user?.uid || "",
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        throw new Error(await res.text());
      }
      res.json().then((data) => router.push(`/parts/${data._id}`));
      console.log("Part listed successfully");
    } catch (error) {
      console.error("Error listing part:", error);
    }
  };

  return (
    <div className="space-y-8">
      {/* Progress Steps */}
      <div className="flex justify-between">
        {["Images", "Details", "Preview"].map((label, index) => (
          <React.Fragment key={label}>
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border-2",
                  step > index + 1 && "bg-primary text-primary-foreground",
                  step === index + 1 && "border-primary"
                )}
              >
                {step > index + 1 ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <span>{index + 1}</span>
                )}
              </div>
              <span className="mt-2 text-sm">{label}</span>
            </div>
            {index < 2 && <div className="flex-1 border-t-2 self-start mt-4" />}
          </React.Fragment>
        ))}
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {step === 1 && (
            <div className="space-y-4">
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
                {images.length > 0 && (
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
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Toyota 2JZ-GTE Engine"
                        {...field}
                      />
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
                          <SelectItem value="suspension">Suspension</SelectItem>
                          <SelectItem value="brakes">Brakes</SelectItem>
                          <SelectItem value="body">Body Parts</SelectItem>
                          <SelectItem value="interior">Interior</SelectItem>
                          <SelectItem value="electrical">Electrical</SelectItem>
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
                      <Input
                        type="number"
                        placeholder="Enter price"
                        {...field}
                      />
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
                      <Textarea
                        placeholder="Describe your part in detail..."
                        className="min-h-[150px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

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

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Vehicle Compatibility</Label>
                  <div className="flex items-center gap-2">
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
                      <div className="grid grid-cols-4 gap-4">
                        <span className="font-medium capitalize">
                          {comp.make}
                        </span>
                        <span className="capitalize">{comp.model}</span>
                        <span>
                          {comp.yearFrom} - {comp.yearTo}
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const compatibility = form.getValues("compatibility");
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

              <Separator />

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

              <Separator />

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Los Angeles, CA" {...field} />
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
                        <Input placeholder="Your contact number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <Card>
              <CardContent className="p-6">
                <div className="grid gap-6">
                  <div className="aspect-square relative">
                    <Image
                      src={images[0] || "/placeholder.svg"}
                      alt="Primary part image"
                      fill
                      className="rounded-lg object-cover"
                      unoptimized={images[0]?.includes("placehold")}
                    />
                  </div>
                  {images.length > 1 && (
                    <div className="grid grid-cols-4 gap-4">
                      {images.slice(1).map((image, index) => (
                        <div key={index} className="aspect-square relative">
                          <Image
                            src={image || "/placeholder.svg"}
                            alt={`Part image ${index + 2}`}
                            fill
                            className="rounded-lg object-cover"
                            unoptimized={image.includes("placehold")}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                  <div>
                    <h2 className="text-2xl font-bold">
                      {form.getValues("title")}
                    </h2>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">
                        {form.getValues("condition")}
                      </Badge>
                      <Badge variant="outline">
                        {form.getValues("category")}
                      </Badge>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        {form.getValues("location")}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="text-2xl font-bold">
                      ${form.getValues("price")}
                    </div>
                    <p className="text-muted-foreground">
                      {form.getValues("description")}
                    </p>
                  </div>
                  <div className="grid gap-2">
                    <div className="font-semibold">Vehicle Compatibility</div>
                    <div className="text-muted-foreground">
                      {form.getValues("make")} {form.getValues("model")}{" "}
                      {form.getValues("year")}
                    </div>
                  </div>
                  <div className="space-y-6">
                    {form.getValues("specifications")?.length > 0 && (
                      <div className="space-y-2">
                        <div className="font-semibold">Specifications</div>
                        <div className="grid gap-2">
                          {form
                            .getValues("specifications")
                            .map((spec, index) => (
                              <div
                                key={index}
                                className="flex justify-between py-1"
                              >
                                <span className="text-muted-foreground">
                                  {spec.name}
                                </span>
                                <span>{spec.value}</span>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                    {form.getValues("features")?.length > 0 && (
                      <div className="space-y-2">
                        <div className="font-semibold">Features</div>
                        <ul className="list-inside list-disc space-y-1 text-muted-foreground">
                          {form.getValues("features").map((feature, index) => (
                            <li key={index}>{feature}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {form.getValues("compatibility")?.length > 0 && (
                      <div className="space-y-2">
                        <div className="font-semibold">Compatible Vehicles</div>
                        <div className="grid gap-2">
                          {form
                            .getValues("compatibility")
                            .map((comp, index) => (
                              <div
                                key={index}
                                className="flex items-center gap-2 text-muted-foreground"
                              >
                                <span className="capitalize">{comp.make}</span>
                                <span className="capitalize">{comp.model}</span>
                                <span>
                                  ({comp.yearFrom} - {comp.yearTo})
                                </span>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex justify-between">
            {step > 1 ? (
              <Button type="button" variant="outline" onClick={prevStep}>
                Back
              </Button>
            ) : (
              <div />
            )}
            {step < 3 ? (
              <Button type="button" onClick={nextStep}>
                Continue
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button type="submit">List Part</Button>
            )}
          </div>
        </form>
      </Form>
    </div>
  );
}
