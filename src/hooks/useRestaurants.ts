// src/hooks/useRestaurants.ts
import { useState, useEffect, useCallback } from "react";
import {
	collection,
	addDoc,
	updateDoc,
	deleteDoc,
	doc,
	getDocs,
	query,
	where,
	orderBy,
	getDoc,
} from "firebase/firestore";
import { db } from "../services/Firebase";
import { Restaurant, RestaurantFormData } from "../types/index";
import { getCoords } from "../services/geocoding";

export const useRestaurants = (city?: string, isAdmin = false) => {
	const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	// --- Hämta restauranger ---
	const fetchRestaurants = useCallback(async () => {
		try {
			setLoading(true);
			const restaurantsRef = collection(db, "restaurants");

			let q;
			if (city && isAdmin === false) {
				q = query(
					restaurantsRef,
					where("city", "==", city),
					where("pending", "==", false), // Vanliga användare ser bara godkända
					orderBy("name", "asc")
				);
			} else if (city && isAdmin === true) {
				q = query(
					restaurantsRef,
					where("city", "==", city),
					where("pending", "==", true),
					orderBy("name", "asc")
				);
			} else {
				q = query(restaurantsRef, orderBy("name", "asc"));
			}

			const snapshot = await getDocs(q);
			const restaurantList: Restaurant[] = snapshot.docs.map(
				(doc) =>
					({
						id: doc.id,
						...doc.data(),
					} as Restaurant)
			);

			setRestaurants(restaurantList);
			setError(null);
		} catch (err: unknown) {
			console.error("Error fetching restaurants:", err);
			setError(err instanceof Error ? err.message : "Unknown error");
		} finally {
			setLoading(false);
		}
	}, [city, isAdmin]);

	useEffect(() => {
		fetchRestaurants();
	}, [fetchRestaurants]);

	// --- Lägg till restaurang ---
	/**
	 * Lägg till restaurang
	 * @param restaurantData Data från formulär
	 * @param isAdmin Om true → admin lägger till restaurang, pending sätts automatiskt till false
	 *                Om false → vanlig användare skickar tips, pending = true
	 */
	const addRestaurant = async (
		restaurantData: RestaurantFormData,
		isAdmin = false
	): Promise<{ success: boolean; id?: string; error?: string }> => {
		try {
			const geoData = await getCoords(
				restaurantData.city,
				restaurantData.address
			);

			const location = {
				lat: geoData.results[0].geometry.location.lat,
				lng: geoData.results[0].geometry.location.lng,
			};

			const newRestaurant: Omit<Restaurant, "id"> = {
				...restaurantData,
				location,
				pending: isAdmin ? false : true, // <-- pending beroende på admin/vanlig användare
				createdAt: new Date(),
				updatedAt: new Date(),
			};

			const docRef = await addDoc(
				collection(db, "restaurants"),
				newRestaurant
			);

			// Uppdatera lokal state
			setRestaurants((prev) =>
				[...prev, { ...newRestaurant, id: docRef.id }].sort((a, b) =>
					a.name.localeCompare(b.name)
				)
			);

			return { success: true, id: docRef.id };
		} catch (err: unknown) {
			console.error("Error adding restaurant:", err);
			return {
				success: false,
				error: err instanceof Error ? err.message : "Unknown error",
			};
		}
	};

	// --- Uppdatera restaurang ---
	const updateRestaurant = async (
		id: string,
		updateData: Partial<RestaurantFormData>
	): Promise<{ success: boolean; error?: string }> => {
		try {
			const docRef = doc(db, "restaurants", id);

			const dataToUpdate: Partial<Restaurant> = {
				...updateData,
				updatedAt: new Date(),
			};

			// Om adress eller stad ändras, geokoda igen
			if (updateData.address || updateData.city) {
				const current = restaurants.find((r) => r.id === id);
				const address = updateData.address ?? current?.address ?? "";
				const city = updateData.city ?? current?.city ?? "";
				const geoData = await getCoords(city, address);

				dataToUpdate.location = {
					lat: geoData.results[0].geometry.location.lat,
					lng: geoData.results[0].geometry.location.lng,
				};
			}

			await updateDoc(docRef, dataToUpdate);

			setRestaurants((prev) =>
				prev.map((r) => (r.id === id ? { ...r, ...dataToUpdate } : r))
			);

			return { success: true };
		} catch (err: unknown) {
			console.error("Error updating restaurant:", err);
			return {
				success: false,
				error: err instanceof Error ? err.message : "Unknown error",
			};
		}
	};

	// --- Ta bort restaurang ---
	const deleteRestaurant = async (
		id: string
	): Promise<{ success: boolean; error?: string }> => {
		try {
			await deleteDoc(doc(db, "restaurants", id));
			setRestaurants((prev) => prev.filter((r) => r.id !== id));
			return { success: true };
		} catch (err: unknown) {
			console.error("Error deleting restaurant:", err);
			return {
				success: false,
				error: err instanceof Error ? err.message : "Unknown error",
			};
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

	// Hämta enskild restaurang
	const fetchRestaurant = useCallback(async () => {
		try {
			setLoading(true);
			const docRef = doc(db, "restaurants", id);
			const docSnap = await getDoc(docRef);

			if (docSnap.exists()) {
				setRestaurant({
					id: docSnap.id,
					...docSnap.data(),
				} as Restaurant);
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
		if (!id) return;
		fetchRestaurant();
	}, [fetchRestaurant, id]);

	return { restaurant, loading, error, refetch: fetchRestaurant };
};
