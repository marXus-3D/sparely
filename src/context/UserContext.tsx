"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { auth } from "@/firebase-config";

interface User {
  name: string;
  email: string;
  uid: string;
  isSeller: boolean;
}

interface UserContextType {
  user: User;
  setUser: (user: User) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>({ name: "", email: "", uid: "", isSeller: false });

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((usr) => {
      if (usr) {
        setUser({
          name: usr.displayName || "",
          email: usr.email || "",
          uid: usr.uid,
          isSeller: false,
        });
        (async () => {
          try {
            const token = await usr.getIdToken();
            const response = await fetch(`http://localhost:8080/api/users/${usr.uid}`, {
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
            });
          } catch (error) {
            console.error("Error loading user data:", error);
          }
        })();
      } else {
        setUser({ name: "", email: "", uid: "", isSeller: false });
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}
