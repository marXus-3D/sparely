"use client";

import type * as React from "react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import { auth } from "@/firebase-config";
import { useUser } from "@/context/UserContext";
import {
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { toast } from "sonner";
import { Switch } from "./ui/switch";
import Link  from "next/link";

const Google = "/GoogleLogo.svg";

export function AuthDialog() {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isSeller, setIsSeller] = useState(false);
  const { setUser } = useUser();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((usr) => {
      if (usr) {
        setIsOpen(false);
        setUser({
          name: usr.displayName || "",
          email: usr.email || "",
          uid: usr.uid,
          isSeller: false,
          phone: usr.phoneNumber || ""
        });
        usr.getIdToken().then((token) => { console.log("Token:", token); });
        (async () => {
          try {
            const token = await usr.getIdToken();
            const response = await fetch(`https://sparely.onrender.com/api/users/${usr.uid}`, {
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
                "uid": usr.uid,
              },
            });
            if (!response.ok) {
              throw new Error("Failed to load additional user data");
            }
            const additionalData = await response.json();
            console.log("Additional user data:", additionalData);
            setUser({
              uid: usr.uid,
              name: additionalData.name,
              email: usr.email || additionalData.email,
              isSeller: additionalData.isSeller,
              phone: additionalData.phone,
            });
          } catch (error) {
            console.error("Error loading user data:", error);
            toast.error("Error loading user data", {
              description: (error as Error).message,
            });
          }
        })();
      } else {
        setIsOpen(true);
      }
    });

    return () => unsubscribe();
  }, []);

  //   async function onSubmit(event: React.FormEvent) {
  //     event.preventDefault();
  //     setIsLoading(true);

  //     setTimeout(() => {
  //       setIsLoading(false);
  //     }, 3000);
  //   }

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      if (result.user.metadata.creationTime == result.user.metadata.lastSignInTime) {
        const token = await result.user.getIdToken();
        const response = await fetch("https://sparely.onrender.com/api/users", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            uid: result.user.uid,
          },
          body: JSON.stringify({
            uid: result.user.uid,
            name: result.user.displayName || "",
            email: result.user.email,
            isSeller: false,
            phone: result.user.phoneNumber || "",
          }),
        });
        if (!response.ok) {
          throw new Error("Failed to create new user: " + (await response.text()));
        }
      }
      toast.success(`Signed in successfully! ${result.user.email}`);
    } catch (error) {
      toast.error("Uh oh! Google sign-in error:", {
        description: (error as Error).message,
      });
    }
  };
  const handleEmailSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      toast(`Signed in successfully! ${result.user.email}`);
    } catch (error) {
      toast.error("Uh oh! Email sign-in error:", {
        description: (error as Error).message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    try {
      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const name = formData.get("name") as string;
      const phone = isSeller ? (formData.get("phone") as string) : "";
      const response = await fetch("https://sparely.onrender.com/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${result.user.getIdToken()}`,
          "uid": result.user.uid,
        },
        body: JSON.stringify({
          uid: result.user.uid,
          name,
          email: result.user.email,
          isSeller,
          phone,
        }),
      });
      if (!response.ok)
        throw new Error("Failed to create user " + response.json());
      toast(`Signed up successfully! ${result.user.email}`);
    } catch (error) {
      toast.error("Uh oh! Email sign-up error:", {
        description: (error as Error).message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">Sign In</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Welcome to Sparely</DialogTitle>
          <DialogDescription>
            Sign in or create an account to continue
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="signin" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="signin">Sign In</TabsTrigger>
            <TabsTrigger value="signup">Sign Up</TabsTrigger>
          </TabsList>
          <TabsContent value="signin" className="mt-4">
            <div className="grid gap-4">
              <Button
                variant="outline"
                type="button"
                disabled={isLoading}
                onClick={handleGoogleSignIn}
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Image
                    src={Google}
                    alt="Google Logo"
                    width={16}
                    height={16}
                    className="mr-2 h-4 w-4"
                  />
                )}{" "}
                Continue with Google
              </Button>
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    Or continue with
                  </span>
                </div>
              </div>
              <form onSubmit={handleEmailSignIn} className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="email-signin">Email</Label>
                  <Input
                    id="email-signin"
                    name="email"
                    placeholder="name@example.com"
                    type="email"
                    autoCapitalize="none"
                    autoComplete="email"
                    autoCorrect="off"
                    disabled={isLoading}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="password-signin">Password</Label>
                  <Input
                    id="password-signin"
                    name="password"
                    type="password"
                    autoCapitalize="none"
                    autoComplete="current-password"
                    disabled={isLoading}
                  />
                </div>
                <Button className="w-full" type="submit" disabled={isLoading}>
                  {isLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Sign In
                </Button>
              </form>
            </div>
          </TabsContent>
          <TabsContent value="signup" className="mt-4">
            <div className="grid gap-4">
              <Button
                variant="outline"
                type="button"
                disabled={isLoading}
                onClick={handleGoogleSignIn}
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Image
                    src={Google}
                    alt="Google Logo"
                    width={16}
                    height={16}
                    className="mr-2 h-4 w-4"
                  />
                )}{" "}
                Continue with Google
              </Button>
              <Label className="text-red-600 text-center">
                {"* If you're a seller please sign up with email."}
              </Label>
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    Or continue with
                  </span>
                </div>
              </div>
              <form onSubmit={handleEmailSignUp} className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="John Doe"
                    type="text"
                    autoCapitalize="none"
                    autoComplete="name"
                    autoCorrect="off"
                    disabled={isLoading}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="email-signup">Email</Label>
                  <Input
                    id="email-signup"
                    name="email"
                    placeholder="name@example.com"
                    type="email"
                    autoCapitalize="none"
                    autoComplete="email"
                    autoCorrect="off"
                    disabled={isLoading}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="password-signup">Password</Label>
                  <Input
                    id="password-signup"
                    name="password"
                    type="password"
                    autoCapitalize="none"
                    autoComplete="new-password"
                    disabled={isLoading}
                  />
                </div>
                {isSeller && (
                  <div className="grid gap-2">
                    <Label htmlFor="name">Phone</Label>
                    <Input
                      id="phone"
                      name="phone"
                      placeholder="251912345678"
                      type="number"
                      autoComplete="tel"
                      disabled={isLoading}
                    />
                  </div>
                )}
                <div className="grid gap-2">
                  <Label htmlFor="name">Seller</Label>
                  <Switch
                    checked={isSeller}
                    onCheckedChange={(val) => setIsSeller(val)}
                  />
                </div>

                <Button className="text-center text-sm" variant={"link"} onClick={() => setIsOpen(false)}>
                  <Link href="/terms">
                    Terms & Conditions
                  </Link>
                </Button>
                <Button className="w-full" type="submit" disabled={isLoading}>
                  {isLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Sign Up
                </Button>
              </form>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
