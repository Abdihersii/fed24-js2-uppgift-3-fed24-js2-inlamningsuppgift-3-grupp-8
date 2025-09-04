import RestaurantForm from "../components/RestaurantForm";

const RestaurantTip = () => {
	return (
		<>
			<h2 className="pb-3">
				Skicka in ett tips om en restaurang du gillar!
			</h2>
			<RestaurantForm pendingStatus={true} />
		</>
	);
};

export default RestaurantTip;
