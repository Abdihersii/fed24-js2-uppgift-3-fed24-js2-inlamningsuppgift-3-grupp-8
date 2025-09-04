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
						<Form.Group className="mb-3">
							<Form.Label>Restaurangens namn</Form.Label>

							<InputGroup className="mb-2">
								<Form.Control
									type="text"
									placeholder="Ange namn"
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
						</Form.Group>

						{/* Adress */}
						<Form.Group className="mb-3">
							<Form.Label>Adress</Form.Label>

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
						</Form.Group>

						{/* Stad */}
						<Form.Group className="mb-3">
							<Form.Label>Stad</Form.Label>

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
						</Form.Group>

						{/* Beskrivning */}
						<Form.Group className="mb-3">
							<Form.Label>Beskrivning</Form.Label>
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
						</Form.Group>

						{/* Kategori */}
						<Form.Group className="mb-3">
							<Form.Label>Kategori</Form.Label>
							<InputGroup className="mb-2">
								<Form.Select
									{...register("category", {
										required: "Kategori behövs",
									})}
								>
									<option value="">Välj kategori</option>
									<option value="Café">Café</option>
									<option value="Restaurang">
										Restaurang
									</option>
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
						</Form.Group>

						{/* Offer */}
						<Form.Group className="mb-2">
							<Form.Label>Utbud</Form.Label>
							<div className="row">
								{[
									"Fika",
									"Lunch",
									"After Work",
									"Middag/Á la carte",
								].map((item) => (
									<div className="col-6" key={item}>
										<Form.Check
											key={item}
											type="checkbox"
											label={item}
											value={item}
											{...register("offer")}
										/>
									</div>
								))}
							</div>
						</Form.Group>

						{/* Valfria fält */}
						<hr className="my-4" />
						<h5 className="mb-3">Kontakt (valfritt)</h5>

						{[
							"Email",
							"Phone",
							"Website",
							"Facebook",
							"Instagram",
						].map((field) => (
							<Form.Group key={field} className="mb-3">
								<Form.Label>{field}</Form.Label>
								<InputGroup className="mb-2">
									<Form.Control
										type="text"
										placeholder={`${field} (valfri)`} // Här lägger vi till "(valfri)"
										{...register(
											field.toLowerCase() as keyof RestaurantFormData
										)}
									/>
								</InputGroup>
							</Form.Group>
						))}

						<Button
							variant="success"
							type="submit"
							className="w-100 mt-3"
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
