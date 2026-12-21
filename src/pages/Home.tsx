import { lazy, Suspense, useEffect, useState } from "react";
import Hero from "../components/Hero";
import SearchCityForm from "../components/forms/SearchCityForm";
import { useSearchParams } from "react-router-dom";
import { getCityAddress, getCoords } from "../services/geocoding";
import { useRestaurants } from "../hooks/useRestaurants";
import LoadingSpinner from "../components/spinners/LoadingSpinner";
import RestaurantCard from "../components/RestaurantCard";

const Map = lazy(() => import("../components/Map"));

export interface Coords {
	lat: number;
	lng: number;
}

const Home = () => {
	const [searchParams, setSearchParams] = useSearchParams();
	const [search, setSearch] = useState(searchParams.get("search") || "");
	const [searchError, setSearchError] = useState<string | false>(false);
	const [city, setCity] = useState<string | null>(null);

	const [userLocation, setUserLocation] = useState<Coords | null>(null);

	// Use Stockholm as default location if user doesn't allow location services
	const [location, setLocation] = useState<Coords>({
		lat: 59.33301461068053,
		lng: 18.065518737099097,
	});

	useEffect(() => {
		const searchTerm = searchParams.get("search");

		setSearch(searchTerm || "");
	}, [searchParams]);

	const getSetGeocodedCoords = async (city: string) => {
		setSearchError(false);
		try {
			const geocodeData = await getCoords(city);

			if (geocodeData.results.length < 1)
				throw new Error("Inga resultat!");

			setLocation({
				lat: geocodeData.results[0].geometry.location.lat,
				lng: geocodeData.results[0].geometry.location.lng,
			});
		} catch (err) {
			console.log("Error fetching resource", err);
			setSearchError(
				err instanceof Error ? err.message : "Något gick fel!"
			);
		}
	};

	// Get city name for searching the DB from location
	useEffect(() => {
		const fetchCity = async () => {
			const city = await getCityAddress(location.lat, location.lng);
			setCity(city.plus_code.compound_code.split(" ")[1].slice(0, -1));
		};
		fetchCity();
	}, [location.lat, location.lng]);

	const { restaurants, loading, error } = useRestaurants(
		city ?? undefined,
		false
	);

	useEffect(() => {
		if ("geolocation" in navigator) {
			navigator.geolocation.getCurrentPosition((position) => {
				setLocation({
					lat: position.coords.latitude,
					lng: position.coords.longitude,
				});
				setUserLocation({
					lat: position.coords.latitude,
					lng: position.coords.longitude,
				});
			});
		} else {
			console.warn("Geolocation not available.");
		}
	}, []);

	const handleSearch = (query: string) => {
		const trimmedQuery = query.trim();

		setSearchParams({ search: trimmedQuery });
	};

	useEffect(() => {
		if (search) {
			getSetGeocodedCoords(search);
		} else {
			setLocation(
				userLocation
					? userLocation
					: { lat: 59.33301461068053, lng: 18.065518737099097 }
			);
		}
	}, [search, userLocation]);

	return (
		<div className="container py-4">
			{/* Hero */}
			<Hero />

			{/* Header */}
			<div className="my-4 text-center">
				<h1 className="display-5 fw-bold text-dark">
					Restauranger i närheten
				</h1>
				<p className="text-muted">
					Hitta din nästa favoritrestaurang med NomNomMap!
				</p>
			</div>

			<SearchCityForm onSearch={handleSearch} />
			{searchError && (
				<span className="fs-6 fw-light text-danger">
					Något gick fel med din sökning: {searchError}
				</span>
			)}

			{/* Grid: lista + karta */}
			<div className="row g-4">
				{/* Lista placeholder */}
				<div id="restaurant-list" className="col-12 col-md-6">
					<div className="card shadow-sm p-3">
						<h2 className="h5 fw-semibold text-secondary">
							Matställen
						</h2>
						{loading && <LoadingSpinner />}

						{!loading &&
							restaurants.length > 0 &&
							restaurants.map((restaurant) => (
								<RestaurantCard
									key={restaurant.id}
									name={restaurant.name}
									category={restaurant.category}
									id={restaurant.id}
									address={restaurant.address}
								/>
							))}

						{!loading && !error && restaurants.length < 1 && (
							<p>Kunde inte hitta några restauranger</p>
						)}

						{error && (
							<p className="text-danger">Ett fel har uppstått!</p>
						)}
					</div>
				</div>
				{/* Map */}
				<div className="col-12 col-md-6">
					<div className="d-flex align-items-center justify-content-center bg-light rounded shadow py-3 px-0">
						<Suspense fallback={<div className="w-100 py-5 text-center" role="status">Laddar kartan…</div>}>
						<Map
							userLocation={userLocation}
							location={location}
							restaurants={restaurants}
						/>
						</Suspense>
					</div>
				</div>
			</div>
		</div>
	);
};

export default Home;
