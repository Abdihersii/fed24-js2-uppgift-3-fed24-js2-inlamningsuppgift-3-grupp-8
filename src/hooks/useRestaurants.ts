import { useState, useEffect } from "react";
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
	const fetchRestaurants = async () => {
		try {
			setLoading(true);
			const restaurantsRef = collection(db, "restaurants");

			let q;
			if (city && pending === false) {
				// Filtrera på stad
				q = query(
					restaurantsRef,
					where("city", "==", city),
					where("pending", "==", false),
					orderBy("name", "asc")
				);
			} else if (city && pending === true) {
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
			const restaurantList: Restaurant[] = [];

			snapshot.forEach((doc) => {
				restaurantList.push({
					id: doc.id,
					...doc.data(),
				} as Restaurant);
			});

			setRestaurants(restaurantList);
			setError(null);
		} catch (err: any) {
			console.error("Error fetching restaurants:", err);
			setError(err.message);
		} finally {
			setLoading(false);
		}
	};

	// Kör fetch när city ändras
	useEffect(() => {
		fetchRestaurants();
	}, [city]);

	// Lägg till ny restaurang
	const addRestaurant = async (
		restaurantData: RestaurantFormData,
		pendingStatus: boolean
	) => {
		try {
			// Geokoda adress först
			const location = await getCoords(
				restaurantData.city,
				restaurantData.address
			);

			const newRestaurant = {
				...restaurantData,
				createdAt: new Date(),
				updatedAt: new Date(),
				pending: pendingStatus,
				location: {
					lat: location.results[0].geometry.location.lat,
					lng: location.results[0].geometry.location.lng,
				},
			};

			const docRef = await addDoc(
				collection(db, "restaurants"),
				newRestaurant
			);

			// Uppdatera lokal state
			const addedRestaurant = {
				id: docRef.id,
				...newRestaurant,
				pending: pendingStatus,
				location: {
					lat: location.results[0].geometry.location.lat,
					lng: location.results[0].geometry.location.lng,
				},
			} as Restaurant;

			setRestaurants((prev) =>
				[...prev, addedRestaurant].sort((a, b) =>
					a.name.localeCompare(b.name)
				)
			);

			return { success: true, id: docRef.id };
		} catch (error: any) {
			console.error("Error adding restaurant:", error);
			return { success: false, error: error.message };
		}
	};

	return {
		restaurants,
		loading,
		error,
		addRestaurant,
		refetch: fetchRestaurants,
	};
};

// Hook för enskild restaurang
export const useRestaurant = (id: string) => {
	const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	// Hämta enskild restaurang
	const fetchRestaurant = async () => {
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
		} catch (err: any) {
			console.error("Error fetching restaurant:", err);
			setError(err.message);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		if (id) {
			fetchRestaurant();
		}
	}, [id]);

	// Uppdatera restaurang
	const updateRestaurant = async (
		updateData: Partial<RestaurantFormData>
	) => {
		try {
			const docRef = doc(db, "restaurants", id);

			const dataToUpdate: any = {
				...updateData,
				updatedAt: new Date(),
			};

			// Geokoda igen om adress eller stad ändrats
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

			// Uppdatera lokal state
			setRestaurant((prev) =>
				prev ? ({ ...prev, ...dataToUpdate } as Restaurant) : null
			);

			return { success: true };
		} catch (error: any) {
			console.error("Error updating restaurant:", error);
			return { success: false, error: error.message };
		}
	};

	// Ta bort restaurang
	const deleteRestaurant = async () => {
		try {
			await deleteDoc(doc(db, "restaurants", id));
			return { success: true };
		} catch (error: any) {
			console.error("Error deleting restaurant:", error);
			return { success: false, error: error.message };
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

// TODO: TEMPORARILY COMMENTED OUT
// // Hjälpfunktion för geokodning
// const geocodeAddress = async (
// 	address: string,
// 	city: string
// ): Promise<{ lat: number; lng: number }> => {
// 	const fullAddress = `${address}, ${city}, Sweden`;

// 	try {
// 		const response = await fetch(
// 			`https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
// 				fullAddress
// 			)}&key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}`
// 		);

// 		const data = await response.json();

// 		if (data.results && data.results.length > 0) {
// 			const location = data.results[0].geometry.location;
// 			return {
// 				lat: location.lat,
// 				lng: location.lng,
// 			};
// 		} else {
// 			// Fallback koordinater för Sverige om geokodning misslyckas
// 			console.warn("Geocoding failed, using fallback coordinates");
// 			return { lat: 59.3293, lng: 18.0686 }; // Stockholm
// 		}
// 	} catch (error) {
// 		console.error("Geocoding error:", error);
// 		return { lat: 59.3293, lng: 18.0686 }; // Stockholm fallback
// 	}
// };
