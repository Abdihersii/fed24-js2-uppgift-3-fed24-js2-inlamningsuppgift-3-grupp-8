import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import Home from "./pages/Home";
import Admin from "./pages/Admin";
import RestaurantDetail from "./pages/RestaurantDetail";
import Login from "./pages/Login";
import ProtectedRoute from "./routes/ProtectedRoute";
import "./assets/scss/App.scss";
import RestaurantTip from "./pages/RestaurantTip";

function App() {
  return (
    <BrowserRouter>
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
          <Route path="/restaurant/:id" element={<RestaurantDetail />} />
					<Route path="tip" element={<RestaurantTip />} />
        </Route>
        <Route path="/login" element={<Login />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;