import "bootstrap/dist/js/bootstrap.bundle.min.js";

const Nav = () => {
	return (
		<nav className="navbar navbar-expand-lg navbar-light bg-light shadow-sm">
			<div className="container">
				<a className="navbar-brand fw-bold" href="/">
					NomNomMap
				</a>

				<button
					className="navbar-toggler"
					type="button"
					data-bs-toggle="collapse"
					data-bs-target="#navbarNav"
					aria-controls="navbarNav"
					aria-expanded="false"
					aria-label="Toggle navbar"
				>
					<span className="navbar-toggler-icon"></span>
				</button>

				<div className="collapse navbar-collapse" id="navbarNav">
					<ul className="navbar-nav ms-auto">
						<li className="nav-item">
							<a className="nav-link" href="/">
								Home
							</a>
						</li>
						<li className="nav-item">
							<a className="nav-link" href="/tip">
								Tipsa
							</a>
						</li>
						<li className="nav-item">
							<a className="nav-link" href="/admin">
								Logga in
							</a>
						</li>
					</ul>
				</div>
			</div>
		</nav>
	);
};

export default Nav;
