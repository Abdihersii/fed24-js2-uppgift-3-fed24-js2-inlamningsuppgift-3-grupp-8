import React from "react";

interface Props {
	activeSection: "restaurants" | "admins" | "profile" | "tips";
	setActiveSection: React.Dispatch<
		React.SetStateAction<"restaurants" | "admins" | "profile" | "tips">
	>;
	logout: () => void;
}

export const AdminSectionButtons: React.FC<Props> = ({
	activeSection,
	setActiveSection,
	logout,
}) => (
	<div className="d-flex justify-content-between align-items-center mb-5 flex-wrap gap-2">
		<div className="d-flex gap-2 flex-wrap">
			<button
				className={`btn btn-outline-primary ${activeSection === "restaurants" ? "active" : ""}`}
				onClick={() => setActiveSection("restaurants")}
			>
				Restauranger
			</button>
			<button
				className={`btn btn-outline-primary ${activeSection === "admins" ? "active" : ""}`}
				onClick={() => setActiveSection("admins")}
			>
				Administratörer
			</button>
			<button
				className={`btn btn-outline-primary ${activeSection === "profile" ? "active" : ""}`}
				onClick={() => setActiveSection("profile")}
			>
				Profil
			</button>
			<button
				className={`btn btn-outline-primary ${activeSection === "tips" ? "active" : ""}`}
				onClick={() => setActiveSection("tips")}
			>
				Tips
			</button>
		</div>
		<button className="btn btn-secondary" onClick={logout}>
			Logga ut
		</button>
	</div>
);