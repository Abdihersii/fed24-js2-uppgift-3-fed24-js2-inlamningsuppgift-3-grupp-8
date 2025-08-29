
// Restaurang-typ
export interface Restaurant {
  id?: string;
  name: string;
  address: string;
  city: string;
  description: string;
  category: RestaurantCategory;
  offer: RestaurantOffer[];
  email?: string;
  phone?: string;
  website?: string;
  facebook?: string;
  instagram?: string;
  location: {
    lat: number;
    lng: number;
  };
  images?: string[]; // URLs till bilder i Storage
  createdAt?: Date;
  updatedAt?: Date;
}

// Kategorier 
export type RestaurantCategory = 
  | 'Café' 
  | 'Restaurang' 
  | 'Snabbmat' 
  | 'Kiosk/grill' 
  | 'Foodtruck';

// Utbud 
export type RestaurantOffer = 
  | 'Fika' 
  | 'Lunch' 
  | 'After Work' 
  | 'Middag/Á la carte';

// Användare-typ
export interface User {
  id?: string;
  name: string;
  email: string;
  photo?: string; // URL till profilbild
  isAdmin?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

// Formulär
export interface RestaurantFormData {
  name: string;
  address: string;
  city: string;
  description: string;
  category: RestaurantCategory;
  offer: RestaurantOffer[];
  email?: string;
  phone?: string;
  website?: string;
  facebook?: string;
  instagram?: string;
}