import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import InputGroup from "react-bootstrap/InputGroup";
import { SubmitHandler, useForm } from "react-hook-form";

interface SearchCityFormData {
	query: string;
}

interface SearchCityFormProps {
	onSearch: (query: string) => void;
}

const SearchCityForm: React.FC<SearchCityFormProps> = ({ onSearch }) => {
	const {
		handleSubmit,
		register,
		formState: { errors },
	} = useForm<SearchCityFormData>();

	const onFormSubmit: SubmitHandler<SearchCityFormData> = (data) => {
		onSearch(data.query);
	};

	return (
		<form onSubmit={handleSubmit(onFormSubmit)} className="mb-3">
			<InputGroup>
				<Form.Control
					type="text"
					placeholder="Sök efter stad..."
					aria-label="Sök efter stad"
					{...register("query", {
						required: "Skriv för att söka",
						minLength: {
							value: 2,
							message: "Ange en längre sökterm",
						},
					})}
				/>
				<Button type="submit" variant="primary" aria-label="Sök">
					Sök
				</Button>
			</InputGroup>

			{errors.query && (
				<div className="form-text text-danger text-small">
					{errors.query.message || "Ogiltlig sökterm"}
				</div>
			)}
		</form>
	);
};

export default SearchCityForm;
