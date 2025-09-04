import React from "react";
import { useAdmin } from "../hooks/useUsers";

export const AdminsSection: React.FC = () => {
	const { admins } = useAdmin();

	return (
		<div className="mb-5 card shadow-sm p-4 rounded-4">
			<h4 className="mb-3">Administratörer</h4>
			<table className="table table-striped table-hover align-middle text-center">
				<thead className="table-dark">
					<tr>
						<th>Namn</th>
						<th>Email</th>
						<th>Bild</th>
					</tr>
				</thead>
				<tbody>
					{admins.map((a) => (
						<tr key={a.id}>
							<td>{a.name}</td>
							<td>{a.email}</td>
							<td>
								{a.photoURL? (
									<img
										src={a.photoURL}
										alt={a.name}
										className="rounded-circle border"
										style={{
											width: 100,
											height: 100,
											objectFit: "cover",
										}}
									/>
								) : (
									<div
										className="bg-secondary text-white rounded-circle d-inline-flex justify-content-center align-items-center"
										style={{ width: 100, height: 100 }}
									>
										-
									</div>
								)}
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
};
