// src/hooks/useRestaurants.ts
import { useState, useEffect, useCallback } from "react";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { db } from "../services/Firebase";
import { Restaurant, RestaurantFormData } from "../types";
import { getCoords } from "../services/geocoding";

// Hook för att hantera flera restauranger
export const useRestaurants = (city?: string, pending?: boolean) => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Hämta restauranger
  const fetchRestaurants = useCallback(async () => {
    try {
      setLoading(true);
      const restaurantsRef = collection(db, "restaurants");

      let q;
      if (city !== undefined && pending !== undefined) {
        q = query(
          restaurantsRef,
          where("city", "==", city),
          where("pending", "==", pending),
          orderBy("name", "asc")
        );
      } else if (city !== undefined) {
        q = query(restaurantsRef, where("city", "==", city), orderBy("name", "asc"));
      } else {
        q = query(restaurantsRef, orderBy("name", "asc"));
      }

      const snapshot = await getDocs(q);
      const restaurantList: Restaurant[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      } as Restaurant));

      setRestaurants(restaurantList);
      setError(null);
    } catch (err: unknown) {
      console.error("Error fetching restaurants:", err);
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [city, pending]);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  // Lägg till ny restaurang
  const addRestaurant = async (restaurantData: RestaurantFormData, pendingStatus: boolean) => {
    try {
      const location = await getCoords(restaurantData.city, restaurantData.address);

      const newRestaurant: Restaurant = {
        ...restaurantData,
        createdAt: new Date(),
        updatedAt: new Date(),
        pending: pendingStatus,
        location: {
          lat: location.results[0].geometry.location.lat,
          lng: location.results[0].geometry.location.lng,
        },
      };

      const docRef = await addDoc(collection(db, "restaurants"), newRestaurant);

      setRestaurants((prev) =>
        [...prev, { ...newRestaurant, id: docRef.id }].sort((a, b) => a.name.localeCompare(b.name))
      );

      return { success: true, id: docRef.id };
    } catch (err: unknown) {
      console.error("Error adding restaurant:", err);
      return { success: false, error: err instanceof Error ? err.message : "Unknown error" };
    }
  };

  // Uppdatera restaurang
  const updateRestaurant = async (id: string, updateData: Partial<RestaurantFormData>) => {
    try {
      const docRef = doc(db, "restaurants", id);

      const dataToUpdate: Partial<Restaurant> = {
        ...updateData,
        updatedAt: new Date(),
      };

      if (updateData.address || updateData.city) {
        const r = restaurants.find((r) => r.id === id);
        const address = updateData.address || r?.address || "";
        const city = updateData.city || r?.city || "";
        const location = await getCoords(city, address);
        dataToUpdate.location = {
          lat: location.results[0].geometry.location.lat,
          lng: location.results[0].geometry.location.lng,
        };
      }

      await updateDoc(docRef, dataToUpdate);

      setRestaurants((prev) =>
        prev.map((r) => (r.id === id ? { ...r, ...dataToUpdate } : r))
      );

      return { success: true };
    } catch (err: unknown) {
      console.error("Error updating restaurant:", err);
      return { success: false, error: err instanceof Error ? err.message : "Unknown error" };
    }
  };

  // Ta bort restaurang
  const deleteRestaurant = async (id: string) => {
    try {
      await deleteDoc(doc(db, "restaurants", id));
      setRestaurants((prev) => prev.filter((r) => r.id !== id));
      return { success: true };
    } catch (err: unknown) {
      console.error("Error deleting restaurant:", err);
      return { success: false, error: err instanceof Error ? err.message : "Unknown error" };
    }
  };

  return {
    restaurants,
    loading,
    error,
    addRestaurant,
    updateRestaurant,
    deleteRestaurant,
    refetch: fetchRestaurants,
  };
};

// Hook för enskild restaurang
export const useRestaurant = (id: string) => {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRestaurant = useCallback(async () => {
    try {
      setLoading(true);
      const docRef = doc(db, "restaurants", id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setRestaurant({ id: docSnap.id, ...docSnap.data() } as Restaurant);
        setError(null);
      } else {
        setError("Restaurang hittades inte");
      }
    } catch (err: unknown) {
      console.error("Error fetching restaurant:", err);
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) fetchRestaurant();
  }, [id, fetchRestaurant]);

  const updateRestaurant = async (updateData: Partial<RestaurantFormData>) => {
    try {
      const docRef = doc(db, "restaurants", id);
      const dataToUpdate: any = { ...updateData, updatedAt: new Date() };

      if (updateData.address || updateData.city) {
        const address = updateData.address || restaurant?.address || "";
        const city = updateData.city || restaurant?.city || "";
        const location = await getCoords(city, address);
        dataToUpdate.location = {
          lat: location.results[0].geometry.location.lat,
          lng: location.results[0].geometry.location.lng,
        };
      }

      await updateDoc(docRef, dataToUpdate);

      setRestaurant((prev) => (prev ? ({ ...prev, ...dataToUpdate } as Restaurant) : null));

      return { success: true };
    } catch (err: unknown) {
      console.error("Error updating restaurant:", err);
      return { success: false, error: err instanceof Error ? err.message : "Unknown error" };
    }
  };

  const deleteRestaurant = async () => {
    try {
      await deleteDoc(doc(db, "restaurants", id));
      return { success: true };
    } catch (err: unknown) {
      console.error("Error deleting restaurant:", err);
      return { success: false, error: err instanceof Error ? err.message : "Unknown error" };
    }
  };

  return {
    restaurant,
    loading,
    error,
    updateRestaurant,
    deleteRestaurant,
    refetch: fetchRestaurant,
  };
};