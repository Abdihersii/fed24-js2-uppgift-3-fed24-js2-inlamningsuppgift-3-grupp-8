import { PropsWithChildren, useState } from "react";
import { RestaurantModalContext } from "./RestaurantModalContext";
import { useRestaurant } from "../hooks/useRestaurants";
import LoadingSpinner from "../components/spinners/LoadingSpinner";
import RestaurantModalContent from "../components/RestaurantModalContent";
import RestaurantModalEdit from "../components/RestaurantModalEdit";

const ModalContextProvider: React.FC<PropsWithChildren> = ({ children }) => {
	const [show, setShow] = useState(false);
	const [id, setId] = useState<string>("");
	const [edit, setEdit] = useState<boolean>(false);

	const { restaurant, loading, error } = useRestaurant(id);

	console.log(restaurant, loading, error);

	const openModal = (modalId: string, edit: boolean) => {
		if (modalId !== id) {
			setId(modalId);
		}
		setShow(true);
		setEdit(edit);
	};

	const closeModal = () => {
		setShow(false);
	};

	return (
		<RestaurantModalContext.Provider
			value={{ show, id, edit, openModal, closeModal }}
		>
			{children}

			{show && restaurant && (
				<div
					className="modal fade show d-block"
					tabIndex={-1}
					role="dialog"
					onClick={closeModal}
				>
					<div
						className="modal-dialog modal-dialog-centered"
						role="document"
						onClick={(e) => e.stopPropagation()}
					>
						<div className="modal-content">
							<div className="modal-header">
								<span className="fs-5 fw-bolder">
									{loading
										? "Laddar..."
										: error
										? "Ett fel uppstod!"
										: restaurant.name}
								</span>
								<button
									type="button"
									className="btn-close"
									aria-label="Close modal"
									onClick={closeModal}
								></button>
							</div>
							<div className="modal-body overflow-auto">
								{loading && <LoadingSpinner />}
								{!loading && !edit && (
									<RestaurantModalContent
										restaurant={restaurant}
									/>
								)}
								{!loading && edit && (
									<RestaurantModalEdit data={restaurant} />
								)}
							</div>
						</div>
					</div>
				</div>
			)}
		</RestaurantModalContext.Provider>
	);
};

export default ModalContextProvider;
