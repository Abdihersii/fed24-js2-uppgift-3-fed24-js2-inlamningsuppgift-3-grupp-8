// src/pages/Home.tsx
import Hero from "../components/Hero";

const Home = () => {
	return (
		<div className="container py-4">
			{/* Hero */}
			<Hero />

			{/* Header */}
			<div className="my-4 text-center">
				<h1 className="display-5 fw-bold text-dark">
					Restauranger i närheten
				</h1>
				<p className="text-muted">
					Hitta din nästa favoritrestaurang med NomNomMap!
				</p>
			</div>

			{/* Grid: lista + karta */}
			<div className="row g-4">
				{/* Lista placeholder */}
				<div className="col-12 col-md-6">
					<div className="card shadow-sm p-3">
						<h2 className="h5 fw-semibold text-secondary">
							Matställen
						</h2>
						<p className="text-muted">
							Här kommer restauranglistan att visas.
						</p>

						{/* Exempel placeholder-kort */}
						<div className="card p-3 mb-3 bg-light">
							<h3 className="h6 fw-medium text-dark">
								Restaurangkort 1
							</h3>
							<p className="text-muted small">Kategori | Betyg</p>
						</div>

						<div className="card p-3 bg-light">
							<h3 className="h6 fw-medium text-dark">
								Restaurangkort 2
							</h3>
							<p className="text-muted small">Kategori | Betyg</p>
						</div>
					</div>
				</div>

				{/* Karta placeholder */}
				<div className="col-12 col-md-6">
					<div
						className="d-flex align-items-center justify-content-center bg-light rounded shadow"
						style={{ height: "400px" }}
					>
						<span className="text-muted">Karta kommer här</span>
					</div>
				</div>
			</div>
		</div>
	);
};

export default Home;
