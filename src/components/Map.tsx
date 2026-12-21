import React, { useEffect, useRef } from "react";
import { GoogleMap, LoadScript, Marker } from "@react-google-maps/api";
import { Coords } from "../pages/Home";
import userMarkerSvg from "../assets/icons/circle-marker.svg?raw";
import RestaurantMarker from "./RestaurantMarker";
import { Restaurant } from "../types";

interface MapProps {
	userLocation: Coords | null;
	location: Coords;
	restaurants: Restaurant[];
}

const containerStyle = {
	width: "100%",
	height: "clamp(280px, 55svh, 400px)",
};

const API_KEY: string = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";

const Map: React.FC<MapProps> = ({ userLocation, location, restaurants }) => {
	const mapRef = useRef<google.maps.Map | null>(null);

	const userMarkerUrl =
		"data:image/svg+xml;charset=UTF-8," + encodeURIComponent(userMarkerSvg);

	const handleOnLoad = (map: google.maps.Map) => {
		mapRef.current = map;

		if (userLocation) {
			map.setCenter(userLocation);
		} else {
			map.setCenter(location);
		}
	};

	useEffect(() => {
		if (mapRef.current && location) {
			mapRef.current.panTo({ lat: location.lat, lng: location.lng });
		}
	}, [location]);

	return (
		<LoadScript googleMapsApiKey={API_KEY}>
			<GoogleMap
				mapContainerStyle={containerStyle}
				onLoad={handleOnLoad}
				zoom={12}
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
							key={restaurant.id}
							id={restaurant.id}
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
