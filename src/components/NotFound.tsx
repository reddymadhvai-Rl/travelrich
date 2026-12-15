import { Link } from "react-router-dom";

/* Shown for any URL that does not match a route. */
export default function NotFound() {
  return (
    <div className="zloader" role="alert" style={{ minHeight: "100vh" }}>
      <h2 style={{ margin: 0 }}>404 – Page not found</h2>
      <span>The page you are looking for does not exist or has been moved.</span>
      <Link className="zbtn" to="/">Back to Dashboard</Link>
    </div>
  );
}
