// src/pages/Admin.tsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useRestaurants } from "../hooks/useRestaurants";
import { useAdmin } from "../hooks/useUsers";
import { useStorage } from "../hooks/useStorage";
import { RestaurantFormData } from "../types/firebase_types";
import { useAuthContext } from "../context/AuthContext";

export default function AdminPage() {
  const navigate = useNavigate();

  // --- Auth ---
  const { currentUser, loading, signOut: logout } = useAuthContext();

  // --- Restauranger ---
  const { restaurants, addRestaurant } = useRestaurants();

  // --- Admin hook ---
  const { admins, loading: adminLoading, updating, updateUserProfile, changePassword } = useAdmin();

  // --- Storage ---
  const { uploading, uploadMultipleImages, uploadImage } = useStorage();

  // --- Form ---
  const { register, handleSubmit, reset } = useForm<RestaurantFormData>();

  // --- Admin-panel state ---
  const [activeSection, setActiveSection] = useState<'restaurants' | 'admins' | 'profile'>('restaurants');

  // --- Bilder för restaurang ---
  const [restaurantImages, setRestaurantImages] = useState<File[]>([]);
  const [previewImages, setPreviewImages] = useState<string[]>([]);

  // --- Profilbild preview ---
  const [profilePhotoPreview, setProfilePhotoPreview] = useState<string>();
  const [profilePhotoFile, setProfilePhotoFile] = useState<File | null>(null);

  // --- Redirect till login ---
  useEffect(() => {
    if (!loading && !currentUser) navigate("/login");
  }, [currentUser, loading, navigate]);

  // --- Hantera bildval för restaurang ---
  const handleRestaurantImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setRestaurantImages(files);
      setPreviewImages(files.map(f => URL.createObjectURL(f)));
    }
  };

  // --- Lägg till restaurang ---
  const onAddRestaurant = async (data: RestaurantFormData) => {
    let imageUrls: string[] = [];

    if (restaurantImages.length > 0) {
      const res = await uploadMultipleImages(restaurantImages, "restaurants");
      if (res.success && res.urls) {
        imageUrls = res.urls;
      }
    }

    await addRestaurant({
      ...data,
      images: imageUrls,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    reset();
    setRestaurantImages([]);
    setPreviewImages([]);
  };

  // --- Profilbild ---
  const handleProfilePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setProfilePhotoFile(file);
      setProfilePhotoPreview(URL.createObjectURL(file));
    }
  };

  // --- Uppdatera profil + lösenord ---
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

    if (password) {
      await changePassword(password);
    }
  };

  if (loading || adminLoading) return <div>Laddar...</div>;
  if (!currentUser) return <div>Du måste logga in för att se denna sida.</div>;

  return (
    <div className="container py-5">
      <h1 className="text-center mb-5">Admin Dashboard</h1>

      {/* --- Sektion-knappar + logout --- */}
      <div className="d-flex justify-content-between align-items-center mb-5 flex-wrap gap-2">
        <div className="d-flex gap-2 flex-wrap">
          <button
            className={`btn btn-outline-primary ${activeSection === 'restaurants' ? 'active' : ''}`}
            onClick={() => setActiveSection('restaurants')}
          >
            Restauranger
          </button>
          <button
            className={`btn btn-outline-primary ${activeSection === 'admins' ? 'active' : ''}`}
            onClick={() => setActiveSection('admins')}
          >
            Administratörer
          </button>
          <button
            className={`btn btn-outline-primary ${activeSection === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveSection('profile')}
          >
            Profil
          </button>
        </div>
        <button className="btn btn-secondary" onClick={logout}>Logga ut</button>
      </div>

      {/* --- Restauranger --- */}
      {activeSection === 'restaurants' && (
        <div className="mb-5">
          {/* Lägg till restaurang */}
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

              {/* Bilder */}
              <div className="col-12">
                <label className="form-label">Bilder</label>
                <input
                  type="file"
                  multiple
                  className="form-control"
                  onChange={handleRestaurantImages}
                />
                {/* Preview */}
                <div className="d-flex gap-2 flex-wrap mt-2">
                  {previewImages.map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt="preview"
                      className="rounded border"
                      style={{ width: 80, height: 80, objectFit: "cover" }}
                    />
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

          {/* Lista restauranger */}
          <div className="card shadow-sm p-4 rounded-4">
            <h4 className="mb-3">Alla restauranger</h4>
            <table className="table table-striped table-hover align-middle">
              <thead className="table-dark">
                <tr><th>Namn</th><th>Adress</th><th>Stad</th><th>Kategori</th><th>Bilder</th></tr>
              </thead>
              <tbody>
                {restaurants.map(r => (
                  <tr key={r.id}>
                    <td>{r.name}</td>
                    <td>{r.address}</td>
                    <td>{r.city}</td>
                    <td>{r.category}</td>
                    <td>
					{r.images?.length ? (
  <div className="d-flex gap-2 flex-wrap">
    {r.images.map((img, i) => (
      <img
        key={i}
        src={img}
        alt={`${r.name} bild ${i}`}
        style={{
          width: 50,
          height: 50,
          objectFit: "cover",
          borderRadius: 6
        }}
      />
    ))}
  </div>
) : (
  <span className="text-muted">Inga bilder</span>
)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- Administratörer --- */}
      {activeSection === 'admins' && (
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
              {admins.map(a => (
                <tr key={a.id}>
                  <td>{a.name}</td>
                  <td>{a.email}</td>
                  <td>
                    {a.photoURL ? (
                      <img
                        src={a.photoURL}
                        alt={a.name}
                        className="rounded-circle border"
                        style={{ width: 100, height: 100, objectFit: "cover", transition: "transform 0.3s" }}
                        onMouseOver={e => (e.currentTarget.style.transform = "scale(1.2)")}
                        onMouseOut={e => (e.currentTarget.style.transform = "scale(1)")}
                      />
                    ) : (
                      <div className="bg-secondary text-white rounded-circle d-inline-flex justify-content-center align-items-center" style={{ width: 100, height: 100 }}>
                        -
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* --- Profil + Lösenord --- */}
      {activeSection === 'profile' && (
        <div className="mb-5 card shadow-sm p-4 rounded-4">
          <h4 className="mb-4 text-center">Min Profil</h4>
          <form
            className="row g-3 justify-content-center"
            onSubmit={async (e: React.FormEvent<HTMLFormElement>) => {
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
            {/* Profilbild som klickbar */}
            <div className="col-12 mb-4 d-flex justify-content-center">
              <img
                src={profilePhotoPreview || currentUser.photoURL || "/default-avatar.png"}
                alt="Profil"
                className="rounded-circle border"
                style={{ width: 180, height: 180, objectFit: "cover", cursor: "pointer" }}
                onClick={() => document.getElementById("profile-photo-input")?.click()}
              />
              <input
                type="file"
                id="profile-photo-input"
                onChange={handleProfilePhotoChange}
                className="d-none"
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Namn</label>
              <input
                type="text"
                name="name"
                defaultValue={currentUser.displayName || ""}
                className="form-control"
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">E-post</label>
              <input
                type="email"
                name="email"
                defaultValue={currentUser.email || ""}
                className="form-control"
              />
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
      )}
    </div>
  );
}