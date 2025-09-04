export interface GeocodingRes {
	plus_code: {
		compound_code: string;
		global_code: string;
	};
	results: [
		{
			address_components: {
				long_name: string;
				short_name: string;
				types: string[];
			}[];
			formatted_address: string;
			geometry: {
				location: {
					lat: number;
					lng: number;
				};
				location_type: string;
				viewport: {
					northeast: {
						lat: number;
						lng: number;
					};
					southwest: {
						lat: number;
						lng: number;
					};
				};
			};
			navigation_points: {
				location: {
					latitude: number;
					longitude: number;
				};
			}[];
		}
	];
	status: string;
}
