import React from "react";
import { GoogleMap, LoadScript, Marker } from "@react-google-maps/api";
import { Coords } from "../pages/Home";

interface MapProps {
	location: Coords;
}

const containerStyle = {
	width: "400px",
	height: "400px",
};

const API_KEY: string = import.meta.env.VITE_API_KEY || "";

const Map: React.FC<MapProps> = ({ location }) => {
	return (
		<LoadScript googleMapsApiKey={API_KEY}>
			<GoogleMap
				mapContainerStyle={containerStyle}
				center={location}
				zoom={13}
			>
				{/* User location/searched city */}
				<Marker
					position={location}
					clickable={false}
					icon={
						"https://cdn-icons-png.flaticon.com/24/1281/1281225.png"
					}
					animation={window.google?.maps.Animation.DROP}
				/>
			</GoogleMap>
		</LoadScript>
	);
};

export default React.memo(Map);
