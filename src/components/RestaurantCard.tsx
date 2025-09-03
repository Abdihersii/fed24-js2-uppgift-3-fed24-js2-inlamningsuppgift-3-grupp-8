import React, { useContext } from "react";
import { RestaurantModalContext } from "../contexts/RestaurantModalContext";

interface RestaurantCardProps {
	name: string;
	category: string;
	id: string;
	address: string;
}

const RestaurantCard: React.FC<RestaurantCardProps> = ({
	name,
	category,
	id,
	address,
}) => {
	const modal = useContext(RestaurantModalContext);
	return (
		<div className="card p-3 mb-3 bg-light">
			<p
				className="h6 fw-medium text-dark text-decoration-underline card-title"
				onClick={() => modal?.openModal(id, false)}
			>
				{name}
			</p>
			<p className="text-muted small">
				{category} | {address}
			</p>
		</div>
	);
};

export default RestaurantCard;
