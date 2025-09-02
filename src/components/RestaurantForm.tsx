import { useForm } from "react-hook-form";
import { Button, Form, InputGroup } from "react-bootstrap";
import { RestaurantFormData } from "../types";
import { useRestaurants } from "../hooks/useRestaurants";
import { useState } from "react";

interface RestaurantFormProps {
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
		console.log("Restaurant data submitted:", data);
		setStatus("Skickar...");
		const result = await addRestaurant(data, pendingStatus);

		if (result.success) {
			setStatus("Tips skickat!");
			reset();
			console.log("Restaurant successfully submitted!");
		} else {
			setStatus("Ett fel uppstod");
			setError(result.error);
			console.error(result.error);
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

						<InputGroup className="mb-2">
							<Form.Control
								type="text"
								placeholder="Address"
								{...register("address", {
									required: "Addressen behövs",
								})}
							/>
						</InputGroup>
						{errors.address && (
							<div className="form-text text-danger">
								{errors.address.message}
							</div>
						)}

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

						<InputGroup className="mb-2">
							<Form.Control
								as="textarea"
								placeholder="Beskrivning"
								{...register("description", {
									required: "Beskrivning behövs",
									minLength: {
										value: 10,
										message: "Too short",
									},
								})}
							/>
						</InputGroup>
						{errors.description && (
							<div className="form-text text-danger">
								{errors.description.message}
							</div>
						)}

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

						<Form.Group className="mb-2">
							<Form.Label>Utbud</Form.Label>
							<div className="d-flex flex-column">
								<Form.Check
									type="checkbox"
									label="Fika"
									value="Fika"
									{...register("offer", {
										validate: (value, formValues) =>
											(formValues.offer &&
												formValues.offer.length > 0) ||
											"Du måste välja minst ett av utbuden",
									})}
								/>
								<Form.Check
									type="checkbox"
									label="Lunch"
									value="Lunch"
									{...register("offer")}
								/>
								<Form.Check
									type="checkbox"
									label="After Work"
									value="After Work"
									{...register("offer")}
								/>
								<Form.Check
									type="checkbox"
									label="Middag/Á la carte"
									value="Middag/Á la carte"
									{...register("offer")}
								/>
							</div>
							{errors.offer && (
								<div className="form-text text-danger">
									{errors.offer.message}
								</div>
							)}
						</Form.Group>

						<InputGroup className="mb-2">
							<Form.Control
								type="email"
								placeholder="Email (valfri)"
								{...register("email")}
							/>
						</InputGroup>

						<InputGroup className="mb-2">
							<Form.Control
								type="tel"
								placeholder="Telefonnummer (valfri)"
								{...register("phone")}
							/>
						</InputGroup>

						<InputGroup className="mb-2">
							<Form.Control
								type="url"
								placeholder="Hemsida (valfri)"
								{...register("website")}
							/>
						</InputGroup>

						<InputGroup className="mb-2">
							<Form.Control
								type="url"
								placeholder="Facebook URL (valfri)"
								{...register("facebook")}
							/>
						</InputGroup>

						<InputGroup className="mb-2">
							<Form.Control
								type="url"
								placeholder="Instagram URL (valfri)"
								{...register("instagram")}
							/>
						</InputGroup>

						<Button
							variant="success"
							type="submit"
							className="w-100"
							disabled={status ? true : false}
						>
							{status ? status : "Skicka tips 🍽️"}
						</Button>

						{error && <p className="text-danger">{error}</p>}
					</Form>
				</div>
			</div>
		</div>
	);
};

export default RestaurantForm;
