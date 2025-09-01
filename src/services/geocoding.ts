// Get coordinates from a street address and city
import axios from "axios";
import { GetCoordsRes } from "../types/geocoding_types";

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

export const getCoords = async (city: string, address: string = "") => {
	const res = await axios.get<GetCoordsRes>(
		`https://maps.googleapis.com/maps/api/geocode/json?address=
			${address},${city}
		&key=${API_KEY}`
	);
	return res.data;
};
