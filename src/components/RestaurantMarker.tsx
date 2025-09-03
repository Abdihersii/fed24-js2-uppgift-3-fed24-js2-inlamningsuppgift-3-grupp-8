import React, { useContext, useState } from "react";
import { Coords } from "../pages/Home";
import cafeMarkerSvg from "../assets/icons/cafe-marker.svg?raw";
import fastfoodMarkerSvg from "../assets/icons/fastfood-marker.svg?raw";
import foodtruckMarkerSvg from "../assets/icons/foodtruck-marker.svg?raw";
import kioskMarkerSvg from "../assets/icons/kiosk-marker.svg?raw";
import restaurantMarkerSvg from "../assets/icons/restaurant-marker.svg?raw";
import { InfoBox, Marker } from "@react-google-maps/api";
import { RestaurantModalContext } from "../contexts/RestaurantModalContext";

interface RestaurantMarkerProps {
	id: string;
	name: string;
	location: Coords;
	category: string;
}

// Decide which marker should be used on the map
const getMarker = (cat: string) => {
	switch (cat) {
		case "café":
			return cafeMarkerSvg;

		case "snabbmat":
			return fastfoodMarkerSvg;

		case "kiosk":
			return kioskMarkerSvg;

		case "grill":
			return kioskMarkerSvg;

		case "foodtruck":
			return foodtruckMarkerSvg;

		default:
			return restaurantMarkerSvg;
	}
};

const RestaurantMarker: React.FC<RestaurantMarkerProps> = ({
	id,
	name,
	location,
	category,
}) => {
	const modal = useContext(RestaurantModalContext);

	const restaurantMarkerUrl =
		"data:image/svg+xml;charset=UTF-8," +
		encodeURIComponent(getMarker(category.toLowerCase()));

	const [showInfo, setShowInfo] = useState(false);

	const toLatLng = (coords: { lat: number; lng: number }) =>
		new google.maps.LatLng(coords.lat, coords.lng);

	return (
		<>
			<Marker
				position={location}
				clickable={true}
				cursor="pointer"
				icon={restaurantMarkerUrl}
				animation={window.google?.maps.Animation.DROP}
				onClick={() => modal?.openModal(id, false)}
				onMouseOver={() => setShowInfo(true)}
				onMouseOut={() => setShowInfo(false)}
				zIndex={1}
			/>

			{showInfo && (
				<InfoBox
					position={toLatLng(location)}
					options={{ closeBoxURL: "", enableEventPropagation: true }}
				>
					<div
						// Styling has to be inline here
						style={{
							background: "#fff",
							padding: "4px 8px",
							borderRadius: "6px",
							color: "#000",
							fontSize: "14px",
							fontWeight: "bold",
							whiteSpace: "nowrap",
							textAlign: "center",
							visibility: `${showInfo ? "visible" : "hidden"}`,
						}}
					>
						{name}
						<br />
						<span style={{ fontWeight: "lighter" }}>
							Tryck for att öppna
						</span>
					</div>
				</InfoBox>
			)}
		</>
	);
};

export default RestaurantMarker;
