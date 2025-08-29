import React from "react";
import { GoogleMap, LoadScript, Marker } from "@react-google-maps/api";
import { Coords } from "../pages/Home";
import userMarkerSvg from "../assets/icons/circle-marker.svg?raw";
import { Restaurant } from "../types/firebase_types";
import RestaurantMarker from "./RestaurantMarker";

interface MapProps {
	userLocation: Coords | null;
	location: Coords;
	restaurants: Restaurant[];
}

const containerStyle = {
	width: "400px",
	height: "400px",
};

const API_KEY: string = import.meta.env.VITE_API_KEY || "";

const Map: React.FC<MapProps> = ({ userLocation, location, restaurants }) => {
	const center = { lat: location.lat, lng: location.lng };
	const userMarkerUrl =
		"data:image/svg+xml;charset=UTF-8," + encodeURIComponent(userMarkerSvg);

	return (
		<LoadScript googleMapsApiKey={API_KEY}>
			<GoogleMap
				mapContainerStyle={containerStyle}
				center={center}
				zoom={13}
				options={{
					disableDefaultUI: true,
					fullscreenControl: true,
					zoomControl: true,
					styles: [
						{
							featureType: "poi",
							elementType: "labels",
							stylers: [{ visibility: "off" }],
						},
						{
							featureType: "poi.business",
							stylers: [{ visibility: "off" }],
						},
						{
							featureType: "poi.medical",
							stylers: [{ visibility: "off" }],
						},
						{
							featureType: "poi.place_of_worship",
							stylers: [{ visibility: "off" }],
						},
						{
							featureType: "poi.school",
							stylers: [{ visibility: "off" }],
						},
						{
							featureType: "poi.sports_complex",
							stylers: [{ visibility: "off" }],
						},
					],
				}}
			>
				{userLocation && (
					<Marker
						position={userLocation}
						clickable={false}
						cursor="default"
						icon={userMarkerUrl}
						animation={window.google?.maps.Animation.DROP}
						zIndex={10}
					/>
				)}

				{restaurants &&
					restaurants.length > 0 &&
					restaurants.map((restaurant) => (
						<RestaurantMarker
							key={restaurant._id}
							id={restaurant._id}
							name={restaurant.name}
							location={restaurant.location}
							category={restaurant.category}
						/>
					))}
			</GoogleMap>
		</LoadScript>
	);
};

export default React.memo(Map);
