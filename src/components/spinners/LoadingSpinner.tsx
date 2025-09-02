const LoadingSpinner = () => {
	return (
		<div className="d-flex justify-content-center mt-5">
			<div
				className="spinner-border text-dark"
				role="status"
				style={{ width: "4rem", height: "4rem" }}
				aria-label="Loading..."
			></div>
		</div>
	);
};

export default LoadingSpinner;
