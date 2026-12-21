// src/components/RestaurantFormSection.tsx
import React, { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { useRestaurants } from "../hooks/useRestaurants";
import { useStorage } from "../hooks/useStorage";
import { RestaurantFormData, Restaurant } from "../types";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { InputGroup, Form } from "react-bootstrap";
import RestaurantEditForm from "./RestaurantEditForm";

export const RestaurantFormSection: React.FC = () => {
  const { restaurants, addRestaurant, deleteRestaurant } = useRestaurants();
  const { uploading, uploadMultipleImages } = useStorage();

  // --- Lägg till form ---
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RestaurantFormData>();
  const [restaurantImages, setRestaurantImages] = useState<File[]>([]);
  const [previewImages, setPreviewImages] = useState<string[]>([]);

  const handleRestaurantImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setRestaurantImages(files);
      setPreviewImages(files.map((f) => URL.createObjectURL(f)));
    }
  };

  const onAddRestaurant = async (data: RestaurantFormData) => {
    let imageUrls: string[] = [];
    if (restaurantImages.length > 0) {
      const res = await uploadMultipleImages(restaurantImages, "restaurants");
      if (res.success && res.urls) imageUrls = res.urls;
    }

    await addRestaurant(
      {
        ...data,
        images: imageUrls,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      true // admin
    );

    reset();
    setRestaurantImages([]);
    setPreviewImages([]);
  };

  // --- Edit modal ---
  const [editingRestaurantId, setEditingRestaurantId] = useState<string | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const openEditModal = (id: string) => {
    setEditingRestaurantId(id);
    setShowEditModal(true);
  };

  const closeEditModal = () => {
    setEditingRestaurantId(null);
    setShowEditModal(false);
  };

  const RestaurantEditFormWrapper: React.FC<{ restaurantId: string; onClose: () => void }> = ({ restaurantId, onClose }) => {
    const restaurant = restaurants.find(r => r.id === restaurantId);
    if (!restaurant) return null;
    return <RestaurantEditForm restaurant={restaurant} onClose={onClose} />;
  };

  // --- React Table setup ---
  const data = useMemo(
    () => restaurants.filter((r) => r.pending === false),
    [restaurants]
  );

  const columns = useMemo<ColumnDef<Restaurant>[]>(
    () => [
      { accessorKey: "name", header: "Namn" },
      { accessorKey: "address", header: "Adress" },
      { accessorKey: "city", header: "Stad" },
      { accessorKey: "category", header: "Kategori" },
      {
        accessorKey: "images",
        header: "Bilder",
        cell: (info) => {
          const images = info.getValue<string[]>();
          return images && images.length ? (
            <div className="d-flex gap-2 flex-wrap">
              {images.filter(Boolean).map((img, i) => (
                <img
                  key={i}
                  src={img}
                  alt={`bild ${i}`}
                  style={{ width: 50, height: 50, objectFit: "cover", borderRadius: 6 }}
                />
              ))}
            </div>
          ) : (
            <span className="text-muted">Inga bilder</span>
          );
        },
      },
      {
        header: "Åtgärder",
        cell: ({ row }) => (
          <div className="d-flex gap-2">
            <button
              className="btn btn-sm btn-secondary"
              onClick={() => openEditModal(row.original.id)}
            >
              Redigera
            </button>
            <button
              className="btn btn-sm btn-danger"
              onClick={async () => {
                if (window.confirm("Är du säker på att du vill radera restaurangen?")) {
                  await deleteRestaurant(row.original.id);
                }
              }}
            >
              Radera
            </button>
          </div>
        ),
      },
    ],
    [deleteRestaurant]
  );

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="mb-5">
      {/* Form */}
      <div className="card shadow-sm p-4 mb-4 rounded-4">
        <h4 className="mb-3">Lägg till restaurang</h4>
        <form onSubmit={handleSubmit(onAddRestaurant)}>
          {/* Namn */}
          <InputGroup className="mb-2">
            <Form.Control
              type="text"
              placeholder="Restaurangens namn"
              {...register("name", { required: "Restaurangens namn behövs" })}
            />
          </InputGroup>
          {errors.name && <div className="form-text text-danger">{errors.name.message}</div>}

          {/* Adress */}
          <InputGroup className="mb-2">
            <Form.Control
              type="text"
              placeholder="Adress"
              {...register("address", { required: "Adress behövs" })}
            />
          </InputGroup>
          {errors.address && <div className="form-text text-danger">{errors.address.message}</div>}

          {/* Stad */}
          <InputGroup className="mb-2">
            <Form.Control
              type="text"
              placeholder="Stad"
              {...register("city", { required: "Staden behövs" })}
            />
          </InputGroup>
          {errors.city && <div className="form-text text-danger">{errors.city.message}</div>}

          {/* Beskrivning */}
          <InputGroup className="mb-2">
            <Form.Control
              as="textarea"
              placeholder="Beskrivning"
              {...register("description", {
                required: "Beskrivning behövs",
                minLength: { value: 10, message: "För kort" },
              })}
            />
          </InputGroup>
          {errors.description && <div className="form-text text-danger">{errors.description.message}</div>}

          {/* Kategori */}
          <InputGroup className="mb-2">
            <Form.Select {...register("category", { required: "Kategori behövs" })}>
              <option value="">Välj kategori</option>
              <option value="Café">Café</option>
              <option value="Restaurang">Restaurang</option>
              <option value="Snabbmat">Snabbmat</option>
              <option value="Kiosk">Kiosk</option>
              <option value="Grill">Grill</option>
              <option value="Foodtruck">Foodtruck</option>
            </Form.Select>
          </InputGroup>
          {errors.category && <div className="form-text text-danger">{errors.category.message}</div>}

          {/* Offer */}
          <Form.Group className="mb-2">
            <Form.Label>Utbud</Form.Label>
            <div className="d-flex flex-column">
              {["Fika", "Lunch", "After Work", "Middag/Á la carte"].map((item) => (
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
          {["Email", "Phone", "Website", "Facebook", "Instagram"].map((field) => (
            <InputGroup key={field} className="mb-2">
              <Form.Control
                type="text"
                placeholder={`${field} (valfri)`}
                {...register(field.toLowerCase() as keyof RestaurantFormData)}
              />
            </InputGroup>
          ))}

          {/* Bilder */}
          <Form.Group className="mb-3">
            <Form.Label>Bilder</Form.Label>
            <Form.Control type="file" multiple onChange={handleRestaurantImages} />
            <div className="d-flex gap-2 flex-wrap mt-2">
              {previewImages.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt="preview"
                  style={{ width: 80, height: 80, objectFit: "cover", borderRadius: 6 }}
                />
              ))}
            </div>
          </Form.Group>

          {/* Submit */}
          <div className="d-grid">
            <button type="submit" className="btn btn-primary" disabled={uploading}>
              {uploading && <span className="spinner-border spinner-border-sm me-2"></span>}
              Lägg till
            </button>
          </div>
        </form>
      </div>

      {/* Table */}
      <div className="card shadow-sm p-4 rounded-4">
        <h4 className="mb-3">Alla restauranger (ej pending)</h4>
        <table className="table table-striped table-hover align-middle">
          <thead className="table-dark">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    aria-sort={header.column.getIsSorted() === "asc" ? "ascending" : header.column.getIsSorted() === "desc" ? "descending" : "none"}
                  >
                    <button type="button" className="btn btn-link p-0 text-reset text-decoration-none" onClick={header.column.getToggleSortingHandler()} aria-label={`Sort by ${header.id}`}>
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getIsSorted() === "asc"
                        ? " ↑"
                        : header.column.getIsSorted() === "desc"
                        ? " ↓"
                        : ""}
                    </button>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit modal */}
      {showEditModal && editingRestaurantId && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          role="dialog"
          onClick={closeEditModal}
        >
          <div
            className="modal-dialog modal-dialog-centered modal-dialog-scrollable"
            role="document"
            style={{ maxWidth: "90%", height: "90%" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="modal-content"
              style={{ maxHeight: "100%", overflowY: "auto", padding: "1rem" }}
            >
              <div className="modal-header">
                <h5 className="modal-title">Redigera restaurang</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={closeEditModal}
                ></button>
              </div>
              <div className="modal-body">
                <RestaurantEditFormWrapper
                  restaurantId={editingRestaurantId}
                  onClose={closeEditModal}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
