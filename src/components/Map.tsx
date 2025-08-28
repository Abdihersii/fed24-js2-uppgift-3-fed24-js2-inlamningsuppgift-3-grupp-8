import React from "react";
import { GoogleMap, LoadScript, Marker } from "@react-google-maps/api";
import { Coords } from "../pages/Home";
interface MapProps {
	userLocation: Coords | null;
	location: Coords;
}

const containerStyle = {
	width: "400px",
	height: "400px",
};

import userMarkerSvg from "../assets/icons/circle-marker.svg?raw";

const API_KEY: string = import.meta.env.VITE_API_KEY || "";

const Map: React.FC<MapProps> = ({ userLocation, location }) => {
	const center = { lat: location.lat, lng: location.lng };
	const userMarkerUrl =
		"data:image/svg+xml;charset=UTF-8," + encodeURIComponent(userMarkerSvg);

	return (
		<LoadScript googleMapsApiKey={API_KEY}>
			<GoogleMap
				mapContainerStyle={containerStyle}
				center={center}
				zoom={13}
			>
				{/* User location/searched city */}
				{userLocation && (
					<Marker
						position={userLocation}
						clickable={false}
						cursor="default"
						icon={userMarkerUrl}
						animation={window.google?.maps.Animation.DROP}
					/>
				)}
			</GoogleMap>
		</LoadScript>
	);
};

export default React.memo(Map);
