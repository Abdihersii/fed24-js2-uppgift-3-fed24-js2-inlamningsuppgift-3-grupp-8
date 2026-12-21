import React, { useMemo, useCallback, useContext, useState } from "react";
import { useRestaurants } from "../hooks/useRestaurants";
import { Restaurant } from "../types/index";
import {
	useReactTable,
	getCoreRowModel,
	getSortedRowModel,
	flexRender,
	ColumnDef,
} from "@tanstack/react-table";
import { RestaurantModalContext } from "../contexts/RestaurantModalContext";
import { useStorage } from "../hooks/useStorage";

export const TipsSection: React.FC = () => {
	const { restaurants, refetch, deleteRestaurant, updateRestaurant } =
		useRestaurants();
	const modalContext = useContext(RestaurantModalContext);
	const { uploadMultipleImages } = useStorage();

	// --- State för lokal preview av bilder ---
	const [localPreviews, setLocalPreviews] = useState<
		Record<string, string[]>
	>({});

	// Filtrera bara tips som är pending
	const pendingTips = useMemo(
		() => restaurants.filter((r) => r.pending),
		[restaurants]
	);

	// Godkänn tipset
	const handleApproveTip = useCallback(
		async (restaurantId: string, restaurantName: string) => {
			const confirmed = window.confirm(
				`Godkänn tipset "${restaurantName}" och gör det synligt för alla användare?`
			);
			if (!confirmed) return;

			try {
				const result = await updateRestaurant(restaurantId, {
					pending: false,
				} as Partial<Restaurant>);
				if (result.success) {
					alert(`Tipset "${restaurantName}" har godkänts!`);
					refetch();
				} else {
					alert("Fel vid godkännande: " + result.error);
				}
			} catch (error: unknown) {
				if (error instanceof Error)
					alert("Fel vid godkännande: " + error.message);
			}
		},
		[updateRestaurant, refetch]
	);

	// Radera tipset
	const handleDeleteTip = useCallback(
		async (restaurantId: string, restaurantName: string) => {
			const confirmed = window.confirm(
				`Är du säker på att du vill radera tipset "${restaurantName}"?`
			);
			if (!confirmed) return;

			try {
				const result = await deleteRestaurant(restaurantId);
				if (result.success) {
					alert(`Tipset "${restaurantName}" har raderats!`);
					refetch();
				} else {
					alert("Fel vid radering: " + result.error);
				}
			} catch (error: unknown) {
				if (error instanceof Error)
					alert("Fel vid radering: " + error.message);
			}
		},
		[deleteRestaurant, refetch]
	);

	// Redigera tipset -> öppna modal
	const handleEditTip = useCallback(
		(restaurant: Restaurant) => {
			modalContext?.openModal(restaurant.id!, true);
		},
		[modalContext]
	);

	// Kolumner för tabellen
	const columns = useMemo<ColumnDef<Restaurant>[]>(
		() => [
			{ accessorKey: "name", header: "Namn" },
			{ accessorKey: "address", header: "Adress" },
			{ accessorKey: "city", header: "Stad" },
			{ accessorKey: "category", header: "Kategori" },
			{
				accessorKey: "images",
				header: "Bilder",
				cell: ({ row }) => {
					const restaurant = row.original;
					const imgs =
						localPreviews[restaurant.id!] ??
						restaurant.images?.filter(Boolean);

					if (!imgs?.length)
						return <span className="text-muted">Inga bilder</span>;

					return (
						<div className="d-flex gap-2 flex-wrap">
							{imgs.map((img, i) => (
								<img
									key={i}
									src={img}
									alt={`bild ${i}`}
									style={{
										width: 50,
										height: 50,
										objectFit: "cover",
										borderRadius: 6,
									}}
								/>
							))}
						</div>
					);
				},
			},
			{
				id: "actions",
				header: "Åtgärder",
				cell: ({ row }) => {
					const restaurant = row.original;
					return (
						<div className="d-flex gap-2 flex-wrap">
							<button
								className="btn btn-warning btn-sm"
								onClick={() => handleEditTip(restaurant)}
							>
								Redigera
							</button>
							<button
								className="btn btn-success btn-sm"
								onClick={async () => {
									if (!restaurant.id) return;
									const files = (localPreviews[
										restaurant.id
									] ?? []) as unknown as File[]; // Typfix
									if (files.length) {
										// Ladda upp bilder till storage
										const uploadResult =
											await uploadMultipleImages(files);
										if (
											uploadResult.success &&
											uploadResult.urls
										) {
											await updateRestaurant(
												restaurant.id,
												{ images: uploadResult.urls }
											);
										}
										setLocalPreviews((prev) => ({
											...prev,
											[restaurant.id!]: [],
										}));
										refetch();
									}
									handleApproveTip(
										restaurant.id!,
										restaurant.name
									);
								}}
							>
								Godkänn
							</button>
							<button
								className="btn btn-danger btn-sm"
								onClick={() =>
									handleDeleteTip(
										restaurant.id!,
										restaurant.name
									)
								}
							>
								Radera
							</button>
						</div>
					);
				},
			},
		],
		[
			handleApproveTip,
			handleDeleteTip,
			handleEditTip,
			localPreviews,
			uploadMultipleImages,
			updateRestaurant,
			refetch,
		]
	);

	const table = useReactTable({
		data: pendingTips,
		columns,
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getSortedRowModel(),
		state: {},
	});

	return (
		<div className="card shadow-sm p-4 rounded-4 mb-5">
			<h4 className="mb-3">
				Tips som väntar på godkännande ({pendingTips.length})
			</h4>
			<p className="text-muted">
				Här visas tips som har status <strong>pending</strong>. Du kan
				redigera, godkänna eller radera varje tips.
			</p>

			{pendingTips.length === 0 ? (
				<div className="alert alert-info">
					<h5>Inga tips väntar på godkännande.</h5>
					<p className="mb-0">
						Alla tips har behandlats eller så har inga tips skickats
						in än.
					</p>
				</div>
			) : (
				<div className="table-responsive">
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
												{flexRender(
													header.column.columnDef.header,
													header.getContext()
												)}
												{{ asc: " ↑", desc: " ↓" }[header.column.getIsSorted() as string] ?? null}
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
										<td key={cell.id}>
											{flexRender(
												cell.column.columnDef.cell,
												cell.getContext()
											)}
										</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</div>
	);
};
