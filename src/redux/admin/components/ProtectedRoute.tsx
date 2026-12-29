import { Navigate } from "react-router-dom";
import { isAuthenticated } from "../../utils/tokenStorage";

/* Renders its children only for a logged-in admin, otherwise sends the user to /login. */
export default function ProtectedRoute({ children }: any) {
  return isAuthenticated() ? children : <Navigate to="/login" replace />;
}
