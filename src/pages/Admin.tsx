import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from "../contexts/AuthContext";
import { AdminSectionButtons } from "../components/AdminSectionButtons";
import { RestaurantFormSection } from "../components/RestaurantFormSection";
import { AdminsSection } from "../components/AdminsSection";
import { ProfileSection } from "../components/ProfileSection";
import { TipsSection } from "../components/TipsSection";

export default function AdminPage() {
	const navigate = useNavigate();
	const { currentUser, loading, signOut } = useAuthContext();
	const [activeSection, setActiveSection] = useState<
		"restaurants" | "admins" | "profile" | "tips"
	>("restaurants");

	useEffect(() => {
		if (!loading && !currentUser) navigate("/login");
	}, [currentUser, loading, navigate]);

	if (loading) return <div>Laddar...</div>;
	if (!currentUser) return <div>Du måste logga in för att se denna sida.</div>;

	return (
		<div className="container py-5">
			<h1 className="text-center mb-5">Admin Dashboard</h1>

			<AdminSectionButtons
				activeSection={activeSection}
				setActiveSection={setActiveSection}
				logout={signOut}
			/>

			{activeSection === "restaurants" && <RestaurantFormSection />}
			{activeSection === "admins" && <AdminsSection />}
			{activeSection === "profile" && <ProfileSection />}
			{activeSection === "tips" && <TipsSection />}
		</div>
	);
}
