import React, { useState } from "react";
import { useStorage } from "../hooks/useStorage";
import { useAdmin } from "../hooks/useUsers"; // <-- rätt hook här
import { useAuthContext } from "../contexts/AuthContext";

export const ProfileSection: React.FC = () => {
	const { currentUser } = useAuthContext(); // bara currentUser här
	const { uploading, uploadImage } = useStorage();
	const { updating, updateUserProfile, changePassword } = useAdmin(); // <-- flyttat hit

	const [profilePhotoFile, setProfilePhotoFile] = useState<File | null>(null);
	const [profilePhotoPreview, setProfilePhotoPreview] = useState<string>();

	const handleProfilePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files && e.target.files[0]) {
			const file = e.target.files[0];
			setProfilePhotoFile(file);
			setProfilePhotoPreview(URL.createObjectURL(file));
		}
	};

	const handleProfileUpdate = async (name?: string, email?: string, password?: string) => {
		if (!currentUser?.uid) return;

		const profileData: { name?: string; email?: string; photo?: string } = {};
		if (name) profileData.name = name;
		if (email) profileData.email = email;

		if (profilePhotoFile) {
			const res = await uploadImage(profilePhotoFile, "profiles");
			if (res.success && res.url) profileData.photo = res.url;
		}

		await updateUserProfile(currentUser.uid, profileData);

		if (password) await changePassword(password);
	};

	return (
		<div className="mb-5 card shadow-sm p-4 rounded-4">
			<h4 className="mb-4 text-center">Min Profil</h4>
			<form
				className="row g-3 justify-content-center"
				onSubmit={async (e) => {
					e.preventDefault();
					const form = e.currentTarget;
					const formData = new FormData(form);
					const name = formData.get("name") as string;
					const email = formData.get("email") as string;
					const password = formData.get("password") as string;

					await handleProfileUpdate(name, email, password);

					const passwordInput = form.querySelector<HTMLInputElement>('input[name="password"]');
					if (passwordInput) passwordInput.value = "";
				}}
			>
				{/* Profilbild */}
				<div className="col-12 mb-4 d-flex justify-content-center">
					<img
						src={profilePhotoPreview || currentUser?.photoURL || "/default-avatar.png"}
						alt="Profil"
						className="rounded-circle border"
						style={{ width: 180, height: 180, objectFit: "cover", cursor: "pointer" }}
						onClick={() => document.getElementById("profile-photo-input")?.click()}
					/>
					<input type="file" id="profile-photo-input" onChange={handleProfilePhotoChange} className="d-none" />
				</div>

				<div className="col-md-6">
					<label className="form-label">Namn</label>
					<input type="text" name="name" defaultValue={currentUser?.displayName || ""} className="form-control" />
				</div>

				<div className="col-md-6">
					<label className="form-label">E-post</label>
					<input type="email" name="email" defaultValue={currentUser?.email || ""} className="form-control" />
				</div>

				<div className="col-md-6">
					<label className="form-label">Nytt lösenord</label>
					<input type="password" name="password" placeholder="Lösenord" className="form-control" />
					<small className="text-muted">Fyll i endast om du vill byta lösenord</small>
				</div>

				<div className="col-md-6 d-grid align-self-end">
					<button className="btn btn-primary" disabled={updating || uploading}>
						{(updating || uploading) && <span className="spinner-border spinner-border-sm me-2"></span>}
						Spara ändringar
					</button>
				</div>
			</form>
		</div>
	);
};
