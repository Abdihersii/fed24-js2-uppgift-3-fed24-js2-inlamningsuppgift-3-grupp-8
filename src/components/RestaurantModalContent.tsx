import React, { useState } from "react";
import { Restaurant } from "../types/index";

interface RestaurantModalContentProps {
	restaurant: Restaurant;
}

const RestaurantModalContent: React.FC<RestaurantModalContentProps> = ({
	restaurant,
}) => {
	const [expandedImage, setExpandedImage] = useState<string | null>(null);

	return (
		<div className="p-3">
			<div className="mb-2">
				<strong>Kategori:</strong> {restaurant.category}
			</div>
			<div className="mb-2">
				<strong>Address:</strong> {restaurant.address} -{" "}
				<a
					target="_blank"
					href={`https://www.google.com/maps/dir//${restaurant.address},${restaurant.city}/`}
				>
					Vägbeskrivning
				</a>
			</div>
			<div className="mb-2">
				<strong>Stad:</strong> {restaurant.city}
			</div>
			<div className="mb-2">
				<strong>Beskrivning:</strong> {restaurant.description}
			</div>

			<div className="mb-2">
				<strong>Utbud:</strong> {restaurant.offer.join(", ")}
			</div>
			{restaurant.email && (
				<div className="mb-2">
					<strong>Email:</strong>{" "}
					<a target="_blank" href={"mailto:" + restaurant.email}>
						{restaurant.email}
					</a>
				</div>
			)}
			{restaurant.phone && (
				<div className="mb-2">
					<strong>Telefon:</strong>{" "}
					<a target="_blank" href={"tel:" + restaurant.phone}>
						{restaurant.phone}
					</a>
				</div>
			)}
			{restaurant.website && (
				<div className="mb-2">
					<strong>Hemsida:</strong>{" "}
					<a target="_blank" href={restaurant.website}>
						{restaurant.website}
					</a>
				</div>
			)}
			{restaurant.facebook && (
				<div className="mb-2">
					<strong>Facebook:</strong>{" "}
					<a target="_blank" href={restaurant.facebook}>
						{restaurant.facebook}
					</a>
				</div>
			)}
			{restaurant.instagram && (
				<div className="mb-2">
					<strong>Instagram:</strong>{" "}
					<a target="_blank" href={restaurant.instagram}>
						{restaurant.instagram}
					</a>
				</div>
			)}

			{restaurant.images && restaurant.images.length > 0 && (
				<div className="mb-2">
					<strong>Bilder:</strong>
					<div className="d-flex flex-wrap gap-2 mt-2">
						{restaurant.images.map((url, i) => (
							<img
								// Inline style needed for this
								style={{ maxHeight: "100px" }}
								key={i}
								src={url}
								alt={`Bild från ${restaurant.name}`}
								className="img-thumbnail restaurant-thumbnail"
								onClick={() => setExpandedImage(url)}
							/>
						))}
					</div>
				</div>
			)}

			{expandedImage && (
				<div
					className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center expanded-image-wrapper"
					onClick={() => setExpandedImage(null)}
				>
					<img
						src={expandedImage}
						alt="expanded"
						className="img-fluid expanded-image"
						onClick={(e) => e.stopPropagation()}
					/>
				</div>
			)}
		</div>
	);
};

export default RestaurantModalContent;
