// src/components/Hero.tsx
import React from "react";

const Hero = () => {
	return (
		<div className="bg-white shadow rounded-3 p-5 mb-5">
			<div className="container text-center">
				<h1 className="display-5 fw-bold mb-3">
					Hitta din nästa favorit
				</h1>
				<h1 className="display-4 fw-bold text-warning mb-3">
					NomNomMap
				</h1>
				<p className="lead text-muted">
					Upptäck de bästa restaurangerna och kaféerna i din närhet.
					Från mysiga kaféer till fina restauranger, vi hjälper dig
					hitta rätt.
				</p>
			</div>
		</div>
	);
};

export default Hero;
