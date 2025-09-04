// src/types/firebase_types.ts

export type RestaurantCategory =
  | 'Café'
  | 'Restaurang'
  | 'Snabbmat'
  | 'Kiosk/grill'
  | 'Foodtruck';

export type RestaurantOffer =
  | 'Fika'
  | 'Lunch'
  | 'After Work'
  | 'Middag/Á la carte';

export interface Restaurant {
  id?: string;          // valfritt, kan komma från DB
  _id?: string;         // om någon branch använder _id
  name: string;
  address: string;
  city: string;
  description?: string;
  category: RestaurantCategory | string;
  offer?: RestaurantOffer[] | string;
  email?: string;
  phone?: string | number;
  website?: string;
  facebook?: string;
  instagram?: string;
  location?: {
    lat: number;
    lng: number;
  };
  photos?: FileList;
  images?: string[];
  pending: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
// För formulär & uppdateringar
export interface RestaurantFormData {
	name: string;
	address: string;
	city: string;
	description: string;
	category: RestaurantCategory;
	offer: RestaurantOffer[];
	email?: string;
	images?: string[];
	createdAt?: Date;
	updatedAt?: Date;
	phone?: string;
	website?: string;
	facebook?: string;
	instagram?: string;
	pending?: boolean;
  }

  export interface User {
	id?: string;
	name: string;
	email?: string;
	photo?: string;      // Endast URL här
	photoFile?: FileList; // Om du behöver själva filen för uppladdning
	photoURL?: string;   // Firebase Auth photo
	isAdmin?: boolean;
	createdAt?: Date;
	updatedAt?: Date;
  }

  // För uppdateringar - inkluderar location
export interface RestaurantUpdateData extends Partial<RestaurantFormData> {
	location?: {
		lat: number;
		lng: number;
	};
	updatedAt?: Date;
}
