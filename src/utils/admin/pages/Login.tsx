import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAppSelector as useSelector, useAppDispatch as useDispatch } from "../../redux/hooks";
import AuthLayout from "../../components/AuthLayout";
import { toast } from "../../components/Toast";
import { isAuthenticated } from "../../utils/tokenStorage";
import { firstError, vEmail, vRequired, vLoginMobile } from "../../common/validation";
import { adminLogin } from "../../redux/slices/authSlice";
import { COMPANY_ACCOUNTS, companyLogin, getCompanySession } from "../../redux/stores/companyPortal";
import "../../assets/styles/company.css";

export default function Login({ role = "admin" }: any) {
  const nav = useNavigate();
  const dispatch = useDispatch();
  const loading = useSelector((s) => s.admin.loading);
  const { state } = useLocation();
  const [id, setId] = useState<any>("");
  const [password, setPassword] = useState<any>("");
  const [show, setShow] = useState<any>(false);
  const [errs, setErrs] = useState<any>({});

  /* each login page only looks at its own session, so admin and company can both be signed in at once */
  if (role === "admin" && isAuthenticated()) return <Navigate to="/" replace />;
  if (role === "company" && getCompanySession()) return <Navigate to="/company" replace />;

  const submit = async (e) => {
    e.preventDefault();
    const e2 = {
      id: role === "company" ? firstError(vRequired(id, "Email"), vEmail(id)) : firstError(vRequired(id, "Mobile number"), vLoginMobile(id)),
      password: vRequired(password, "Password"),
    };
    setErrs(e2);
    if (e2.id || e2.password) { document.getElementById(e2.id ? "lg_id" : "lg_pw")?.focus(); return; }
    if (role === "company") {
      const me = companyLogin(id, password);
      if (!me) { toast.error("Invalid company email or password"); return; }
      toast.success(`Welcome, ${me.company}`);
      nav("/company", { replace: true });
      return;
    }
    try {
      const res = await dispatch(adminLogin({ mobile: id.replace(/[\s-]/g, ""), password })).unwrap();
      toast.success(res.message || "Login successful");
      nav("/", { replace: true });
    } catch (msg) {
      toast.error(typeof msg === "string" ? msg : "Login failed. Please try again.");
    }
  };

  return (
    <AuthLayout variant={role}>
      <form className="login-card" onSubmit={submit} noValidate>
        <h2>{role === "company" ? "Company Login" : "Admin Login"}</h2>
        <p className="sub">{role === "company" ? "Sign in to view and track your company vehicles" : "Sign in to your travel admin panel"}</p>
        {state?.reset && <div className="ok-note">Password updated. Please sign in with your new password.</div>}
        <div className={`field ${errs.id ? "has-err" : ""}`}>
          <label htmlFor="lg_id">{role === "company" ? "Email" : "Mobile Number"}</label>
          <input id="lg_id" type={role === "company" ? "text" : "tel"} inputMode={role === "company" ? "email" : "numeric"} autoComplete="username" autoFocus value={id} maxLength={role === "company" ? undefined : 10}
            onChange={(e) => { setId(role === "company" ? e.target.value : e.target.value.replace(/\D/g, "")); setErrs((p) => ({ ...p, id: "" })); }} placeholder={role === "company" ? "company@example.com" : "9876543210"}
            aria-invalid={!!errs.id} aria-describedby={errs.id ? "lg_id_err" : undefined} />
          {errs.id && <small className="ferr" id="lg_id_err" role="alert">{errs.id}</small>}
        </div>
        <div className={`field ${errs.password ? "has-err" : ""}`}>
          <label htmlFor="lg_pw">Password</label>
          <div className="pw-wrap">
            <input id="lg_pw" type={show ? "text" : "password"} autoComplete="current-password" value={password}
              onChange={(e) => { setPassword(e.target.value); setErrs((p) => ({ ...p, password: "" })); }} placeholder="••••••••"
              aria-invalid={!!errs.password} />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>
              {show ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {errs.password && <small className="ferr" role="alert">{errs.password}</small>}
        </div>
        {role === "admin" && <div className="auth-row"><Link to="/forgot-password" className="auth-link">Forgot password?</Link></div>}
        <button className="btn" type="submit" disabled={loading}>{loading && <span className="zspinner on-btn" aria-hidden="true" />}{loading ? "Signing in..." : "Login"}</button>
        {role === "company" && (
          <div className="demo-box">
            <b>Demo company logins</b>
            {COMPANY_ACCOUNTS.map((a) => (
              <div className="demo-row" key={a.email}>
                <span>{a.company}<small>{a.email} · {a.password}</small></span>
                <button type="button" onClick={() => { setId(a.email); setPassword(a.password); setErrs({}); }}>Use</button>
              </div>
            ))}
          </div>
        )}
      </form>
    </AuthLayout>
  );
}
