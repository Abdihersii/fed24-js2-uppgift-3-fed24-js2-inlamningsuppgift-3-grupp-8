// src/components/TipsSection.tsx
import React, { useMemo, useContext } from "react";
import { useRestaurants } from "../hooks/useRestaurants";
import { Restaurant } from "../types/firebase_types";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  ColumnDef,
} from "@tanstack/react-table";
import { ref } from "firebase/storage";

export const TipsSection: React.FC = () => {
 const { restaurants,  refetch, deleteRestaurant, updateRestaurant } = useRestaurants(); //  Added refetch, updateRestaurant & deleteRestaurant 

 // Nya Funktioner Som Jag Skapade 
 // Hantera rendering av tips 
 
 const handleDeleteTip = async ( restaurantId: string, restaurantName: string) => {
  const confirmed = window.confirm ( 
  `Är du söker på att du vill rendera tipset "${restaurantName}"?`
  );

  if ( !confirmed ) return ;

  try { 
    // Anvand useRestaurant hook f;r att radera

    const { deleteRestaurant } = useRestaurants(restaurantId);
    const result = await deleteRestaurant(restaurantId);

    if ( result.success) {
      alert (`Tipset "${restaurantName}" har raderats!`);
      refetch(); // uppdatera listan 
    }

    else {
      alert ('Fel vid radering: ' + result.error);
    }
  }

  catch ( error: any ) {
    console.error ('Error deleting tip : ', error );
    alert ('Fel vid radering: ' + error.message);
  }
 
};

  // Hantera godk'nnande av tips 

  const handleApproveTip = async ( restaurantId: string, restaurantName: string ) => {
    const confirmed = window.confirm(
      `Godkänn tipset "${restaurantName}" och gör det synligt för alla användare?`
    );

    if ( !confirmed ) return ;

    try {
      const { updateRestaurant } = useRestaurants(restaurantId);
      const result = await updateRestaurant (restaurantId, {pending : false });

      if (result.success) {
        alert(`Tipset "${restaurantName}" har godkänts!`);
        refetch(); // Uppdatera listan
      } else {
        alert('Fel vid godkännande: ' + result.error);
      }
    } catch (error: any) {
      console.error('Error approving tip:', error);
      alert('Fel vid godkännande: ' + error.message);
    }
  };

  // Visa Detaljer utan modal 
  const handleViewDetails = ( restaurants: Restaurant) => {
    const details = `
    📍 ${restaurants.name}
    🏠 ${restaurants.address}, ${restaurants.city}
    🍽️ ${restaurants.category}
    📝 ${restaurants.description}
    📞 ${restaurants.phone || 'Ingen  telefon'}
    📧 ${restaurants.email || 'Ingen email'}
    🌐 ${restaurants.website || 'Ingen website'}
    📷 ${restaurants.images?.length || 0} bilder
    `;
    alert(details);
  };

  // REDIGERA 
  const handleEditTip = (restaurants: Restaurant) => {
 const newName = prompt ('Nytt namn: ', restaurants.name);
 if (newName && newName !== restaurants.name){


   // Här skulle man normalt öppna ett redigeringsformulär
         
   alert(`Redigering av "${restaurants.name}" kommer snart!\nTillfälligt: använd godkänn/radera istället.`);
 }
  };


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

      {
        id: "actions",
        header: "Åtgärder",
        cell: ({ row }) => {
          const restaurant = row.original;
          return (
            <div className="d-flex gap-2 flex-wrap">
              {/* Se visa detaljer */}
              <button
                className="btn btn-info btn-sm"
                onClick={() => handleViewDetails(restaurant)}
                title="Visa detaljer"
              >
                👁️ Se
              </button>
              
              {/* Uppdatera (redigera) */}
              <button
                className="btn btn-warning btn-sm"
                onClick={() => handleEditTip(restaurant)}
                title="Redigera tips"
              >
                ✏️ Redigera
              </button>
              
              {/* Godk[nn tips */}
              <button
                className="btn btn-success btn-sm"
                onClick={() => handleApproveTip(restaurant.id!, restaurant.name)}
                title="Godkänn och publicera"
              >
                ✅ Godkänn
              </button>
              
              {/* Radera */}
              <button
                className="btn btn-danger btn-sm"
                onClick={() => handleDeleteTip(restaurant.id!, restaurant.name)}
                title="Radera tips"
              >
                🗑️ Radera
              </button>
            </div>
          );
        },
      },
    ],
    [refetch]
  );

const table = useReactTable({
    data: restaurants || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: {},
  });

  return (
    <div className="card shadow-sm p-4 rounded-4 mb-5">
      <h4 className="mb-3">Tips som väntar på godkännande</h4>
      <p className="text-muted">
        Här visas tips som har status <strong>pending</strong>. Du kan se, redigera, godkänna eller radera varje tips.
      </p>

      
      {restaurants.length === 0 ? (
        <div className="alert alert-info">
          <h5>🎉 Inga tips väntar på godkännande!</h5>
          <p className="mb-0">Alla tips har behandlats eller så har inga tips skickats in än.</p>
        </div>
      ) : (
        <>
          <div className="mb-3">
            <small className="text-muted">
              📊 Totalt {restaurants?.length} tips väntar på behandling
            </small>
          </div>
          
          <div className="table-responsive">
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
                      <td key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};