export interface Restaurant {
	_id: string;
	name: string;
	address: string;
	city: string;
	description?: string;
	category: string;
	offer: string;
	email?: string;
	phone?: number;
	website?: string;
	facebook?: string;
	instagram?: string;
	location: {
		lat: number;
		lng: number;
	};
	photos?: FileList;
}

export interface User {
	name: string;
	email: string;
	photo?: FileList;
}
