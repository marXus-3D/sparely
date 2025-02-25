"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { auth } from "@/firebase-config";

interface User {
  name: string;
  email: string;
  uid: string;
}

interface UserContextType {
  user: User;
  setUser: (user: User) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>({ name: "", email: "", uid: "" });

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((usr) => {
      if (usr) {
        setUser({
          name: usr.displayName || "",
          email: usr.email || "",
          uid: usr.uid,
        });
      } else {
        setUser({ name: "", email: "", uid: "" });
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
