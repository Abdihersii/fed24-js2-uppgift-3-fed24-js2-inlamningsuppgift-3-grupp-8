const Nav = () => {
	return (
	  <nav className="navbar navbar-expand-lg navbar-light bg-light shadow-sm">
		<div className="container">
		  <a className="navbar-brand fw-bold" href="/">NomNomMap</a>
		  <div className="collapse navbar-collapse">
			<ul className="navbar-nav ms-auto">
			  <li className="nav-item">
				<a className="nav-link" href="/">Hem</a>
			  </li>
			  <li className="nav-item">
				<a className="nav-link" href="/admin">Logga in</a>
			  </li>
			</ul>
		  </div>
		</div>
	  </nav>
	);
  };

  export default Nav;