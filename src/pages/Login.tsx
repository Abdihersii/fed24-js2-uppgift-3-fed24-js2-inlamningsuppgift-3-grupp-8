// src/pages/Login.tsx
import React, { useState,} from "react";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../services/Firebase";
import { User } from "../types/firebase_types";

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Hämta användardata från Firestore
      const snap = await getDoc(doc(db, "Users", user.uid));
	  console.log("UID som loggar in:", user.uid);
      if (!snap.exists()) {
        setError("Användardata saknas i databasen.");
        setLoading(false);
        return;
      }

      const data = snap.data() as User;

      if (!data.isAdmin) {
        setError("Du har inte behörighet att logga in som admin.");
        setLoading(false);
        return;
      }

      // Navigera till admin
      navigate("/admin");

    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
      else setError("Något gick fel vid inloggning.");
    }

    setLoading(false);
  };

  return (
    <div className="container py-5">
      <h1 className="text-center mb-4">Admin Login</h1>
      <form onSubmit={handleSubmit} className="mx-auto" style={{ maxWidth: 400 }}>
        {error && <div className="alert alert-danger">{error}</div>}
        <div className="mb-3">
          <label className="form-label">Email</label>
          <input
            type="email"
            className="form-control"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Password</label>
          <input
            type="password"
            className="form-control"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn btn-primary w-100" disabled={loading}>
          {loading ? "Loggar in..." : "Logga in"}
        </button>
      </form>
    </div>
  );
}