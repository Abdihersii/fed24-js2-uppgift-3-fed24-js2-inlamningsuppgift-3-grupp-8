const Nav = () => {
	return (
	  <nav className="navbar navbar-expand-lg navbar-light bg-light shadow-sm">
		<div className="container">
		  <a className="navbar-brand fw-bold" href="/">NomNomMap</a>
		  <div className="collapse navbar-collapse">
			<ul className="navbar-nav ms-auto">
			  <li className="nav-item">
				<a className="nav-link" href="/">Home</a>
			  </li>
			  <li className="nav-item">
				<a className="nav-link" href="/admin">Admin</a>
			  </li>
			</ul>
		  </div>
		</div>
	  </nav>
	);
  };

  export default Nav;