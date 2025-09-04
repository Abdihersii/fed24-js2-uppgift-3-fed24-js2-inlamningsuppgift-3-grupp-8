// src/components/RestaurantForm.tsx
import { useForm } from "react-hook-form";
import { Button, Form, InputGroup } from "react-bootstrap";
import { RestaurantFormData } from "../types";
import { useRestaurants } from "../hooks/useRestaurants";
import { useState } from "react";

interface RestaurantFormProps {
	/** Om true → användare skickar tips som ska granskas (pending = true) */
	pendingStatus: boolean;
}

const RestaurantForm: React.FC<RestaurantFormProps> = ({ pendingStatus }) => {
	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<RestaurantFormData>();

	const { addRestaurant } = useRestaurants();
	const [status, setStatus] = useState<string | null>(null);
	const [error, setError] = useState<string | boolean>(false);

	const onFormSubmit = async (data: RestaurantFormData) => {
		setStatus("Skickar...");
		// Här skickar vi in pending-status direkt
		const result = await addRestaurant(data, !pendingStatus);

		if (result.success) {
			setStatus("Tips skickat!");
			reset();
		} else {
			setStatus("Ett fel uppstod");
			setError(result.error || "Okänt fel");
		}
	};

	return (
		<div className="container">
			<div className="row justify-content-center">
				<div className="col-12 col-md-10">
					<Form
						onSubmit={handleSubmit(onFormSubmit)}
						className="mb-3 w-100 w-md-50 mx-auto"
					>
						{/* Namn */}
						<InputGroup className="mb-2">
							<Form.Control
								type="text"
								placeholder="Restaurangens namn"
								{...register("name", {
									required: "Restaurangens namn behövs",
								})}
							/>
						</InputGroup>
						{errors.name && (
							<div className="form-text text-danger">
								{errors.name.message}
							</div>
						)}

						{/* Adress */}
						<InputGroup className="mb-2">
							<Form.Control
								type="text"
								placeholder="Adress"
								{...register("address", {
									required: "Adress behövs",
								})}
							/>
						</InputGroup>
						{errors.address && (
							<div className="form-text text-danger">
								{errors.address.message}
							</div>
						)}

						{/* Stad */}
						<InputGroup className="mb-2">
							<Form.Control
								type="text"
								placeholder="Stad"
								{...register("city", {
									required: "Staden behövs",
								})}
							/>
						</InputGroup>
						{errors.city && (
							<div className="form-text text-danger">
								{errors.city.message}
							</div>
						)}

						{/* Beskrivning */}
						<InputGroup className="mb-2">
							<Form.Control
								as="textarea"
								placeholder="Beskrivning"
								{...register("description", {
									required: "Beskrivning behövs",
									minLength: {
										value: 10,
										message: "För kort",
									},
								})}
							/>
						</InputGroup>
						{errors.description && (
							<div className="form-text text-danger">
								{errors.description.message}
							</div>
						)}

						{/* Kategori */}
						<InputGroup className="mb-2">
							<Form.Select
								{...register("category", {
									required: "Kategori behövs",
								})}
							>
								<option value="">Välj kategori</option>
								<option value="Café">Café</option>
								<option value="Restaurang">Restaurang</option>
								<option value="Snabbmat">Snabbmat</option>
								<option value="Kiosk">Kiosk</option>
								<option value="Grill">Grill</option>
								<option value="Foodtruck">Foodtruck</option>
							</Form.Select>
						</InputGroup>
						{errors.category && (
							<div className="form-text text-danger">
								{errors.category.message}
							</div>
						)}

						{/* Offer */}
						<Form.Group className="mb-2">
							<Form.Label>Utbud</Form.Label>
							<div className="d-flex flex-column">
								{[
									"Fika",
									"Lunch",
									"After Work",
									"Middag/Á la carte",
								].map((item) => (
									<Form.Check
										key={item}
										type="checkbox"
										label={item}
										value={item}
										{...register("offer")}
									/>
								))}
							</div>
						</Form.Group>

						{/* Valfria fält */}
						{[
							"Email",
							"Phone",
							"Website",
							"Facebook",
							"Instagram",
						].map((field) => (
							<InputGroup key={field} className="mb-2">
								<Form.Control
									type="text"
									placeholder={`${field} (valfri)`} // Här lägger vi till "(valfri)"
									{...register(
										field.toLowerCase() as keyof RestaurantFormData
									)}
								/>
							</InputGroup>
						))}

						<Button
							variant="success"
							type="submit"
							className="w-100"
							disabled={!!status}
						>
							{status ?? "Skicka tips 🍽️"}
						</Button>

						{error && <p className="text-danger mt-2">{error}</p>}
					</Form>
				</div>
			</div>
		</div>
	);
};

export default RestaurantForm;
