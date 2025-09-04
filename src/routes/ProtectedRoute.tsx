import { Navigate } from "react-router-dom";
import { useAuthContext } from "../contexts/AuthContext";
import { JSX } from "react";

interface Props {
  children: JSX.Element;
}

export default function ProtectedRoute({ children }: Props) {
  const { currentUser, loading } = useAuthContext();

  if (loading) return <div>Laddar...</div>;

  if (!currentUser) return <Navigate to="/login" replace />;

  return children;
}
