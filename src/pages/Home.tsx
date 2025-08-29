// src/pages/Home.tsx
import { useEffect, useState } from "react";
import Hero from "../components/Hero";
import Map from "../components/Map";
import { Restaurant } from "../types/firebase_types";

export interface Coords {
	lat: number;
	lng: number;
}

const Home = () => {
	// Use Stockholm as default location
	const [location, setLocation] = useState<Coords>({
		lat: 59.33301461068053,
		lng: 18.065518737099097,
	});

	const [userLocation, setUserLocation] = useState<Coords | null>(null);

	// TODO: REMOVE DUMMY DATA AFTER LINKED TO FIREBASE
	const dummyRestaurants: Restaurant[] = [
		{
			_id: "hfehufewh74",
			name: "Långt namn för ett café",
			address: "Sallerupsvägen 80",
			city: "Malmö",
			description: "hhehe",
			category: "café",
			offer: "lunch",
			location: {
				lat: 55.6011944,
				lng: 13.0384636,
			},
		},

		{
			_id: "oefwfejiw",
			name: "Kort namn",
			address: "Sallerupsvägen 70",
			city: "Malmö",
			description: "hhehe",
			category: "snabbmat",
			offer: "lunch",
			location: {
				lat: 55.6012934,
				lng: 13.0380507,
			},
		},
	];

	const data = dummyRestaurants;

	// Get the user's location on load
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

			{/* Grid: lista + karta */}
			<div className="row g-4">
				{/* Lista placeholder */}
				<div className="col-12 col-md-6">
					<div className="card shadow-sm p-3">
						<h2 className="h5 fw-semibold text-secondary">
							Matställen
						</h2>
						<p className="text-muted">
							Här kommer restauranglistan att visas.
						</p>

						{/* Exempel placeholder-kort */}
						<div className="card p-3 mb-3 bg-light">
							<h3 className="h6 fw-medium text-dark">
								Restaurangkort 1
							</h3>
							<p className="text-muted small">Kategori | Betyg</p>
						</div>

						<div className="card p-3 bg-light">
							<h3 className="h6 fw-medium text-dark">
								Restaurangkort 2
							</h3>
							<p className="text-muted small">Kategori | Betyg</p>
						</div>
					</div>
				</div>
				{/* Map */}
				<div className="col-12 col-md-6">
					<div className="d-flex align-items-center justify-content-center bg-light rounded shadow py-3 px-0">
						<Map
							userLocation={userLocation}
							location={location}
							restaurants={data}
						/>
					</div>
				</div>
			</div>
		</div>
	);
};

export default Home;
