import axios from "axios";
import { GeocodingRes } from "../types/geocoding_types";

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

// Get coordinates from a street address and city
export const getCoords = async (city: string, address: string = "") => {
	const res = await axios.get<GeocodingRes>(
		`https://maps.googleapis.com/maps/api/geocode/json?address=
			${address},${city}
		&key=${API_KEY}`
	);
	return res.data;
};

// Get street address and city from coordinates
export const getCityAddress = async (lat: number, lng: number) => {
	const res = await axios.get<GeocodingRes>(
		`https://maps.googleapis.com/maps/api/geocode/json?latlng=
			${lat},${lng}
		&key=${API_KEY}`
	);
	return res.data;
};
