import React from "react";
import { Link } from "react-router-dom";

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
	console.log("from card");
	return (
		<div className="card p-3 mb-3 bg-light">
			<Link className="h6 fw-medium text-dark" to={`/restaurant/${id}`}>
				{name}
			</Link>
			<p className="text-muted small">
				{category} | {address}
			</p>
		</div>
	);
};

export default RestaurantCard;
