// src/components/RestaurantFormSection.tsx
import React, { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { useRestaurants } from "../hooks/useRestaurants";
import { useStorage } from "../hooks/useStorage";
import { RestaurantFormData, Restaurant } from "../types/firebase_types";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";

export const RestaurantFormSection: React.FC = () => {
  const { restaurants, addRestaurant } = useRestaurants();
  const { uploading, uploadMultipleImages } = useStorage();
  const { register, handleSubmit, reset } = useForm<RestaurantFormData>();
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

  // --- React Table setup ---
  const data = useMemo(() => restaurants.filter((r) => r.pending === false), [restaurants]);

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
    ],
    []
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
        <form onSubmit={handleSubmit(onAddRestaurant)} className="row g-3">
          <div className="col-md-3">
            <input {...register("name")} placeholder="Namn" className="form-control" required />
          </div>
          <div className="col-md-3">
            <input {...register("address")} placeholder="Adress" className="form-control" required />
          </div>
          <div className="col-md-2">
            <input {...register("city")} placeholder="Stad" className="form-control" required />
          </div>
          <div className="col-md-2">
            <input {...register("category")} placeholder="Kategori" className="form-control" required />
          </div>

          <div className="col-12">
            <label className="form-label">Bilder</label>
            <input type="file" multiple className="form-control" onChange={handleRestaurantImages} />
            <div className="d-flex gap-2 flex-wrap mt-2">
              {previewImages.map((src, i) => (
                <img key={i} src={src} alt="preview" style={{ width: 80, height: 80, objectFit: "cover", borderRadius: 6 }} />
              ))}
            </div>
          </div>

          <div className="col-md-2 d-grid">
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
                    style={{ cursor: "pointer" }}
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                    <span>
                      {header.column.getIsSorted() === "asc"
                        ? " 🔼"
                        : header.column.getIsSorted() === "desc"
                        ? " 🔽"
                        : ""}
                    </span>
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
    </div>
  );
};