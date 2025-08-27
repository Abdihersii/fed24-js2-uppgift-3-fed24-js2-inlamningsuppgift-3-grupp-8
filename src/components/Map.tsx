import React from "react";
import { GoogleMap, LoadScript } from "@react-google-maps/api";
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
				zoom={10}
			>
				{/* Child components, such as markers, info windows, etc. */}
				<></>
			</GoogleMap>
		</LoadScript>
	);
};

export default React.memo(Map);
