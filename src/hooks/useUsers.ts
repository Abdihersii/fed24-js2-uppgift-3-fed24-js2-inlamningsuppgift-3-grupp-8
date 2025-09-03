import { useState, useEffect } from 'react';
import {
  collection,
  getDocs,
  query,
  orderBy,
  doc,
  updateDoc,
  Timestamp
} from 'firebase/firestore';
import { updateProfile, updatePassword, updateEmail } from 'firebase/auth';
import { db, auth } from '../services/Firebase';
import { User } from '../types/firebase_types';

export const useAdmin = () => {
  // Admin list
  const [admins, setAdmins] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Profil-uppdatering state
  const [updating, setUpdating] = useState(false);

  // Hämta alla admins
  const fetchAdmins = async (): Promise<User[]> => {
    try {
      setLoading(true);
      const usersRef = collection(db, 'Users');
      const q = query(usersRef, orderBy('name', 'asc'));
      const snapshot = await getDocs(q);

      const adminList: User[] = snapshot.docs.map(docSnap => {
		const data = docSnap.data();
		return {
		  id: docSnap.id,
		  name: typeof data.name === 'string' ? data.name : '',
		  email: typeof data.email === 'string' ? data.email : '',
		  photoURL: typeof data.photo === 'string' ? data.photo : undefined, 
		  createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : undefined,
		  updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : undefined
		};
	  });

      setAdmins(adminList);
      setError(null);
      return adminList;
    } catch (err: unknown) {
      console.error('Error fetching admins:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      return [];
    } finally {
      setLoading(false);
    }
  };

  // Uppdatera aktuell admins profil
  const updateUserProfile = async (
    userId: string,
    profileData: { name?: string; email?: string; photo?: string }
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      setUpdating(true);

      // Firestore
      const userRef = doc(db, 'Users', userId);
      await updateDoc(userRef, { ...profileData, updatedAt: new Date() });

      if (auth.currentUser) {
        // DisplayName och photoURL
        if (profileData.name || profileData.photo) {
          await updateProfile(auth.currentUser, {
            displayName: profileData.name ?? auth.currentUser.displayName,
            photoURL: profileData.photo ?? auth.currentUser.photoURL
          });
        }

        // E-post i Auth
        if (profileData.email && profileData.email !== auth.currentUser.email) {
          await updateEmail(auth.currentUser, profileData.email);
        }
      }

      setUpdating(false);
      return { success: true };
    } catch (err: unknown) {
      console.error('Error updating profile:', err);
      setUpdating(false);
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
    }
  };

  // Byt lösenord
  const changePassword = async (newPassword: string): Promise<{ success: boolean; error?: string }> => {
    try {
      if (!auth.currentUser) return { success: false, error: 'Ingen admin inloggad' };
      await updatePassword(auth.currentUser, newPassword);
      return { success: true };
    } catch (err: unknown) {
      console.error('Error changing password:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  return {
    admins,
    loading,
    error,
    updating,
    refetch: fetchAdmins,
    updateUserProfile,
    changePassword
  };
};