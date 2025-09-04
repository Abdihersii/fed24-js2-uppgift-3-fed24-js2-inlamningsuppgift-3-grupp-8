import RestaurantForm from "../components/RestaurantForm";

const RestaurantTip = () => {
	return (
		<>
			<div className="card shadow-sm p-3">
				<h2 className="pb-3 text-center">
					Skicka in ett tips om en restaurang du gillar!
				</h2>
				<RestaurantForm pendingStatus={true} />
			</div>
		</>
	);
};

export default RestaurantTip;
