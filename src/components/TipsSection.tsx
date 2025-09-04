// src/components/TipsSection.tsx
import React, { useMemo } from "react";
import { useRestaurants } from "../hooks/useRestaurants";
import { Restaurant } from "../types/firebase_types";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  ColumnDef,
} from "@tanstack/react-table";

export const TipsSection: React.FC = () => {
  const { restaurants } = useRestaurants();

  // --- Filtrera tips som väntar på godkännande ---
  const data = useMemo(
    () => restaurants.filter((r) => r.pending === true),
    [restaurants]
  );

  // --- Kolumner för React Table ---
  const columns = useMemo<ColumnDef<Restaurant>[]>(
    () => [
      { accessorKey: "name", header: "Namn" },
      { accessorKey: "address", header: "Adress" },
      { accessorKey: "city", header: "Stad" },
      { accessorKey: "category", header: "Kategori" },
      {
        accessorKey: "images",
        header: "Bilder",
        cell: ({ getValue }) => {
          const imgs = getValue<string[]>()?.filter(Boolean);
          if (!imgs?.length) return <span className="text-muted">Inga bilder</span>;
          return (
            <div className="d-flex gap-2 flex-wrap">
              {imgs.map((img, i) => (
                <img
                  key={i}
                  src={img}
                  alt={`bild ${i}`}
                  style={{ width: 50, height: 50, objectFit: "cover", borderRadius: 6 }}
                />
              ))}
            </div>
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
    state: {},
  });

  return (
    <div className="card shadow-sm p-4 rounded-4 mb-5">
      <h4 className="mb-3">Tips som väntar på godkännande</h4>
      <p className="text-muted">
        Här visas tips som har status <strong>pending</strong>.
      </p>

      <table className="table table-striped table-hover align-middle">
        <thead className="table-dark">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  onClick={header.column.getToggleSortingHandler()}
                  style={{ cursor: "pointer" }}
                >
                  {flexRender(header.column.columnDef.header, header.getContext())}
                  {{
                    asc: " 🔼",
                    desc: " 🔽",
                  }[header.column.getIsSorted() as string] ?? null}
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
  );
};