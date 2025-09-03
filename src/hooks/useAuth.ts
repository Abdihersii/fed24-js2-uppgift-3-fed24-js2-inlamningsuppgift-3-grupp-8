// src/hooks/useAuth.ts
import { useState, useEffect } from 'react';
import {
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../services/Firebase';
import { User } from '../types/firebase_types';

export const useAuth = () => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userData, setUserData] = useState<User | null>(null);
  const [loading, setLoading] = useState(true); // laddar auth + userDoc

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setLoading(true);
      setCurrentUser(user);

      if (user) {
        try {
          const snap = await getDoc(doc(db, 'users', user.uid));
          if (snap.exists()) {
            const data = snap.data();
            setUserData({
              id: snap.id,
              name: data.name ?? '',
              email: data.email ?? '',
              photo: data.photo ?? undefined,
              isAdmin: data.isAdmin ?? false,
              createdAt: data.createdAt?.toDate?.() ?? undefined,
              updatedAt: data.updatedAt?.toDate?.() ?? undefined,
            });
          } else {
            setUserData(null);
          }
        } catch (e) {
          console.error('Error fetching user data:', e);
          setUserData(null);
        }
      } else {
        setUserData(null);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return { success: true };
    } catch (error: unknown) {
      if (error instanceof Error) return { success: false, error: error.message };
      return { success: false, error: 'Unknown error' };
    }
  };

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      return { success: true };
    } catch (error: unknown) {
      if (error instanceof Error) return { success: false, error: error.message };
      return { success: false, error: 'Unknown error' };
    }
  };

  // --- Rätt ställe för isAdmin ---
  const isAdmin = loading ? undefined : Boolean(userData?.isAdmin);

  return { currentUser, userData, loading, signIn, signOut, isAdmin };
};