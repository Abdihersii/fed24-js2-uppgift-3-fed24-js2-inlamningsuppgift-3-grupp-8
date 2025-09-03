// src/hooks/useRestaurants.ts
import { useState, useEffect, useCallback } from 'react';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  orderBy
} from 'firebase/firestore';
import { db } from '../services/Firebase';
import { Restaurant, RestaurantFormData } from '../types/firebase_types';

export const useRestaurants = (city?: string) => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // --- Hämta alla restauranger ---
  const fetchRestaurants = useCallback(async () => {
    try {
      setLoading(true);
      const restaurantsRef = collection(db, 'restaurants');
      const q = city
        ? query(restaurantsRef, where('city', '==', city), orderBy('name', 'asc'))
        : query(restaurantsRef, orderBy('name', 'asc'));

      const snapshot = await getDocs(q);
      const restaurantList: Restaurant[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Restaurant));

      setRestaurants(restaurantList);
      setError(null);
    } catch (err: unknown) {
      console.error('Error fetching restaurants:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [city]);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  // --- Lägg till restaurang ---
  const addRestaurant = async (restaurantData: RestaurantFormData) => {
    try {
      const location = await geocodeAddress(restaurantData.address, restaurantData.city);

      const newRestaurant: Restaurant = {
        ...restaurantData,
        location,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const docRef = await addDoc(collection(db, 'restaurants'), newRestaurant);

      setRestaurants(prev =>
        [...prev, { ...newRestaurant, id: docRef.id }].sort((a, b) => a.name.localeCompare(b.name))
      );

      return { success: true, id: docRef.id };
    } catch (err: unknown) {
      console.error('Error adding restaurant:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
    }
  };

  // --- Uppdatera restaurang ---
  const updateRestaurant = async (id: string, updateData: Partial<RestaurantFormData>) => {
    try {
      const docRef = doc(db, 'restaurants', id);

      const dataToUpdate: Partial<Restaurant> = {
        ...updateData,
        updatedAt: new Date()
      };

      if (updateData.address || updateData.city) {
        const r = restaurants.find(r => r.id === id);
        const address = updateData.address || r?.address || '';
        const city = updateData.city || r?.city || '';
        const location = await geocodeAddress(address, city);
        dataToUpdate.location = location;
      }

      await updateDoc(docRef, dataToUpdate);

      setRestaurants(prev =>
        prev.map(r => (r.id === id ? { ...r, ...dataToUpdate } : r))
      );

      return { success: true };
    } catch (err: unknown) {
      console.error('Error updating restaurant:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
    }
  };

  // --- Ta bort restaurang ---
  const deleteRestaurant = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'restaurants', id));
      setRestaurants(prev => prev.filter(r => r.id !== id));
      return { success: true };
    } catch (err: unknown) {
      console.error('Error deleting restaurant:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
    }
  };

  return {
    restaurants,
    loading,
    error,
    addRestaurant,
    updateRestaurant,
    deleteRestaurant,
    refetch: fetchRestaurants
  };
};

// --- Geocoding med Google Maps API (VITE-kompatibel) ---
const geocodeAddress = async (address: string, city: string): Promise<{ lat: number; lng: number }> => {
  const fullAddress = `${address}, ${city}, Sweden`;
  try {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(fullAddress)}&key=${apiKey}`
    );
    const data = await response.json();

    if (data.results?.length) {
      const location = data.results[0].geometry.location;
      return { lat: location.lat, lng: location.lng };
    }

    console.warn('Geocoding failed, using fallback coordinates');
    return { lat: 59.3293, lng: 18.0686 };
  } catch (err) {
    console.error('Geocoding error:', err);
    return { lat: 59.3293, lng: 18.0686 };
  }
};