import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Restaurant, RestaurantFormData, RestaurantOffer } from "../types";
import { useRestaurants } from "../hooks/useRestaurants";
import { useStorage } from "../hooks/useStorage";
import { Form, InputGroup } from "react-bootstrap";

interface Props {
  restaurant: Restaurant;
  onClose: () => void;
  onDelete?: (id: string) => void; // Ny prop för att uppdatera listan direkt
}

const RestaurantEditForm: React.FC<Props> = ({ restaurant, onClose, onDelete }) => {
  const { updateRestaurant, deleteRestaurant } = useRestaurants();
  const { register, handleSubmit, formState: { errors } } = useForm<RestaurantFormData>({
    defaultValues: { ...restaurant },
  });

  const { uploading, uploadMultipleImages } = useStorage();
  const [newImages, setNewImages] = useState<File[]>([]);
  const [previewImages, setPreviewImages] = useState<string[]>([]);

  const handleImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setNewImages(files);
      setPreviewImages(files.map((f) => URL.createObjectURL(f)));
    }
  };

  const onUpdate = async (data: RestaurantFormData) => {
    let imageUrls = restaurant.images || [];
    if (newImages.length > 0) {
      const res = await uploadMultipleImages(newImages, "restaurants");
      if (res.success && res.urls) {
        imageUrls = [...imageUrls, ...res.urls];
      }
    }

    await updateRestaurant(restaurant.id, {
      ...data,
      images: imageUrls,
      updatedAt: new Date(),
    });

    onClose();
  };

  const handleDelete = async () => {
    if (window.confirm("Är du säker på att du vill radera restaurangen?")) {
      await deleteRestaurant(restaurant.id);
      if (onDelete) onDelete(restaurant.id); // uppdatera direkt i tabellen
      onClose();
    }
  };

  return (
    <form onSubmit={handleSubmit(onUpdate)}>
      {/* Namn */}
      <InputGroup className="mb-2">
        <Form.Control type="text" placeholder="Restaurangens namn" {...register("name", { required: "Restaurangens namn behövs" })} />
      </InputGroup>
      {errors.name && <div className="form-text text-danger">{errors.name.message}</div>}

      {/* Adress */}
      <InputGroup className="mb-2">
        <Form.Control type="text" placeholder="Adress" {...register("address", { required: "Adress behövs" })} />
      </InputGroup>
      {errors.address && <div className="form-text text-danger">{errors.address.message}</div>}

      {/* Stad */}
      <InputGroup className="mb-2">
        <Form.Control type="text" placeholder="Stad" {...register("city", { required: "Staden behövs" })} />
      </InputGroup>
      {errors.city && <div className="form-text text-danger">{errors.city.message}</div>}

      {/* Beskrivning */}
      <InputGroup className="mb-2">
        <Form.Control as="textarea" placeholder="Beskrivning" {...register("description", { required: "Beskrivning behövs", minLength: { value: 10, message: "För kort" } })} />
      </InputGroup>
      {errors.description && <div className="form-text text-danger">{errors.description.message}</div>}

      {/* Kategori */}
      <InputGroup className="mb-2">
        <Form.Select {...register("category", { required: "Kategori behövs" })}>
          <option value="">Välj kategori</option>
          <option value="Café">Café</option>
          <option value="Restaurang">Restaurang</option>
          <option value="Snabbmat">Snabbmat</option>
          <option value="Kiosk/grill">Kiosk/grill</option>
          <option value="Foodtruck">Foodtruck</option>
        </Form.Select>
      </InputGroup>
      {errors.category && <div className="form-text text-danger">{errors.category.message}</div>}

      {/* Utbud */}
      <Form.Group className="mb-2">
        <Form.Label>Utbud</Form.Label>
        <div className="d-flex flex-column">
          {(["Fika", "Lunch", "After Work", "Middag/Á la carte"] as RestaurantOffer[]).map((item) => (
            <Form.Check
              key={item}
              type="checkbox"
              label={item}
              value={item}
              {...register("offer")}
              defaultChecked={restaurant.offer?.includes(item)}
            />
          ))}
        </div>
      </Form.Group>

      {/* Valfria fält */}
      {["Email", "Phone", "Website", "Facebook", "Instagram"].map((field) => (
        <InputGroup key={field} className="mb-2">
          <Form.Control type="text" placeholder={`${field} (valfri)`} {...register(field.toLowerCase() as keyof RestaurantFormData)} />
        </InputGroup>
      ))}

      {/* Bilder */}
      <Form.Group className="mb-3">
        <Form.Label>Bilder</Form.Label>
        <Form.Control type="file" multiple onChange={handleImages} />
        <div className="d-flex gap-2 flex-wrap mt-2">
          {restaurant.images?.map((src, i) => (
            <img key={i} src={src} alt="existing" style={{ width: 80, height: 80, objectFit: "cover", borderRadius: 6 }} />
          ))}
          {previewImages.map((src, i) => (
            <img key={i} src={src} alt="new" style={{ width: 80, height: 80, objectFit: "cover", borderRadius: 6 }} />
          ))}
        </div>
      </Form.Group>

      {/* Knappar */}
      <div className="d-flex justify-content-between">
        <button type="submit" className="btn btn-primary" disabled={uploading}>
          {uploading ? "Uppdaterar..." : "Uppdatera"}
        </button>
        <button type="button" className="btn btn-danger" onClick={handleDelete}>
          Radera
        </button>
      </div>
    </form>
  );
};

export default RestaurantEditForm;