import { Outlet } from "react-router-dom";
import Nav from "../components/Nav";
import Footer from "../components/Footer";

const MainLayout = () => {
  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      {/* Navbar */}
      <Nav />

      {/* Main content */}
      <main className="flex-grow-1 container py-4">
        <Outlet />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default MainLayout;