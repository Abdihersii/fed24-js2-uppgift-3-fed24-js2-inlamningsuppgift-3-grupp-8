// src/main.tsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "bootstrap/dist/css/bootstrap.min.css";
import { AuthProvider } from "./contexts/AuthContext"; // ← skapa denna
import RestaurantModalContextProvider from "./contexts/RestaurantModalContextProvider";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
	<React.StrictMode>
		<RestaurantModalContextProvider>
			<AuthProvider>
				<App />
			</AuthProvider>
		</RestaurantModalContextProvider>
	</React.StrictMode>
);
