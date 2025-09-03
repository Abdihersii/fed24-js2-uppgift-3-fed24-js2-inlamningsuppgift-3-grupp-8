import { createContext } from "react";

interface RestaurantModalContextType {
	show: boolean;
	id: string | null;
	edit: boolean;
	openModal: (id: string, edit: boolean) => void;
	closeModal: () => void;
}

export const RestaurantModalContext =
	createContext<RestaurantModalContextType | null>(null);
