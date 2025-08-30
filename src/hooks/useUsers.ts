
import { useState, useEffect } from 'react';
import { 
  collection, 
  getDocs, 
  query, 
  where, 
  orderBy,
  doc,
  updateDoc,
  getDoc
} from 'firebase/firestore';
import { updateProfile, updatePassword } from 'firebase/auth';
import { db, auth } from '../services/Firebase';
import { User } from '../types';

// Hook för att hantera användare - Admin-Funktionalitet
export const useUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [admins, setAdmins] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Hämta alla användare
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const usersRef = collection(db, 'users');
      const q = query(usersRef, orderBy('name', 'asc'));
      
      const snapshot = await getDocs(q);
      const userList: User[] = [];
      const adminList: User[] = [];
      
      snapshot.forEach((doc) => {
        const userData = { id: doc.id, ...doc.data() } as User;
        userList.push(userData);
        
        // Separera admins
        if (userData.isAdmin) {
          adminList.push(userData);
        }
      });

      setUsers(userList);
      setAdmins(adminList);
      setError(null);
    } catch (err: any) {
      console.error('Error fetching users:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Hämta endast admins
  const fetchAdmins = async () => {
    try {
      const usersRef = collection(db, 'users');
      const q = query(
        usersRef, 
        where('isAdmin', '==', true), 
        orderBy('name', 'asc')
      );
      
      const snapshot = await getDocs(q);
      const adminList: User[] = [];
      
      snapshot.forEach((doc) => {
        adminList.push({ id: doc.id, ...doc.data() } as User);
      });

      setAdmins(adminList);
      return adminList;
    } catch (err: any) {
      console.error('Error fetching admins:', err);
      return [];
    }
  };

  return {
    users,
    admins,
    loading,
    error,
    refetch: fetchUsers,
    fetchAdmins
  };
};

// Hook för att hantera aktuell användares profil
export const useProfile = () => {
  const [updating, setUpdating] = useState(false);

  // Uppdatera profil
  const updateUserProfile = async (
    userId: string,
    profileData: {
      name?: string;
      email?: string;
      photo?: string;
    }
  ) => {
    try {
      setUpdating(true);
      
      // Uppdatera i Firestore
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        ...profileData,
        updatedAt: new Date()
      });

      // Uppdatera Firebase Auth profil också
      if (auth.currentUser && (profileData.name || profileData.photo)) {
        await updateProfile(auth.currentUser, {
          displayName: profileData.name || auth.currentUser.displayName,
          photoURL: profileData.photo || auth.currentUser.photoURL
        });
      }

      setUpdating(false);
      return { success: true };
    } catch (error: any) {
      console.error('Error updating profile:', error);
      setUpdating(false);
      return { success: false, error: error.message };
    }
  };

  // Ändra lösenord
  const changePassword = async (newPassword: string) => {
    try {
      if (!auth.currentUser) {
        return { success: false, error: 'Ingen användare inloggad' };
      }

      await updatePassword(auth.currentUser, newPassword);
      return { success: true };
    } catch (error: any) {
      console.error('Error changing password:', error);
      return { success: false, error: error.message };
    }
  };

  return {
    updating,
    updateUserProfile,
    changePassword
  };
};