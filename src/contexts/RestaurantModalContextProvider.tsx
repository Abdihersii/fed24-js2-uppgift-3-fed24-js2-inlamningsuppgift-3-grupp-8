import { PropsWithChildren, useState } from "react";
import { RestaurantModalContext } from "./RestaurantModalContext";
import LoadingSpinner from "../components/spinners/LoadingSpinner";
import RestaurantModalContent from "../components/RestaurantModalContent";
import RestaurantEditForm from "../components/RestaurantEditForm"; // 👈 importera edit-formen
import { useRestaurant } from "../hooks/useRestaurants";

const ModalContextProvider: React.FC<PropsWithChildren> = ({ children }) => {
	const [show, setShow] = useState(false);
	const [id, setId] = useState<string>("");
	const [edit, setEdit] = useState<boolean>(false);

	const { restaurant, loading, error } = useRestaurant(id);

	const openModal = (modalId: string, editMode: boolean) => {
		if (modalId !== id) {
			setId(modalId);
		}
		setShow(true);
		setEdit(editMode);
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
						<div className="modal-content shadow-lg">
							<div className="modal-header">
								<span className="fs-5 fw-bolder">
									{loading
										? "Laddar..."
										: error
										? "Ett fel uppstod!"
										: edit
										? "Redigera restaurang"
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
									<RestaurantEditForm
										restaurant={restaurant}
										onClose={closeModal} // 👈 stänger modalen när edit är klar
									/>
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
