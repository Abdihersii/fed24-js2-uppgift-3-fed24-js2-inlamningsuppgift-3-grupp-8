import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import MainLayout from "./layouts/MainLayout";
import ProtectedRoute from "./routes/ProtectedRoute";
import "./assets/scss/App.scss";

const Home = lazy(() => import("./pages/Home"));
const Admin = lazy(() => import("./pages/Admin"));
const Login = lazy(() => import("./pages/Login"));
const RestaurantTip = lazy(() => import("./pages/RestaurantTip"));

function App() {
	return (
		<BrowserRouter>
			<Suspense fallback={<div className="container py-5" role="status">Laddar sidan…</div>}>
				<Routes>
					<Route element={<MainLayout />}>
						<Route path="/" element={<Home />} />
						<Route
							path="/admin"
							element={
								<ProtectedRoute>
									<Admin />
								</ProtectedRoute>
							}
						/>
						<Route path="tip" element={<RestaurantTip />} />
					</Route>
					<Route path="/login" element={<Login />} />
				</Routes>
			</Suspense>
		</BrowserRouter>
	);
}

export default App;
