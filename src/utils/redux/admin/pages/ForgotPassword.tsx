import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useAppSelector as useSelector, useAppDispatch as useDispatch } from "../../redux/hooks";
import AuthLayout from "../../components/AuthLayout";
import { toast } from "../../components/Toast";
import { mask } from "../../utils/tokenStorage";
import { firstError, vRequired, vLoginMobile, vOtp, vMin, vMatch } from "../../common/validation";
import { sendOtp as sendOtpThunk, verifyOtp, resetPassword } from "../../redux/slices/authSlice";

/* 3 steps: 1) mobile  2) OTP  3) new password */
export default function ForgotPassword() {
  const nav = useNavigate();
  const dispatch = useDispatch();
  const loading = useSelector((s) => s.admin.loading);
  const [step, setStep] = useState<any>(1);
  const [id, setId] = useState<any>("");
  const [otp, setOtp] = useState<any>("");
  const [pw, setPw] = useState<any>("");
  const [pw2, setPw2] = useState<any>("");
  const [show, setShow] = useState<any>(false);
  const [wait, setWait] = useState<any>(0);
  const [errs, setErrs] = useState<any>({});
  const [devOtp, setDevOtp] = useState<any>(""); // OTP echoed by the API (dev only)

  useEffect(() => { setErrs({}); }, [step]);
  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const fail = (msg, fallback) => toast.error(typeof msg === "string" ? msg : fallback);

  const sendOtp = async (e?: any) => {
    e?.preventDefault();
    const bad = firstError(vRequired(id, "Mobile number"), vLoginMobile(id));
    setErrs({ id: bad });
    if (bad) return;
    try {
      const res = await dispatch(sendOtpThunk(id)).unwrap();
      setDevOtp(res?.otp ? String(res.otp) : "");
      toast.success(res?.message || "OTP sent");
      setOtp(""); setWait(30); setStep(2);
    } catch (msg) { fail(msg, "Failed to send OTP"); }
  };
  const verify = async (e) => {
    e.preventDefault();
    const bad = firstError(vRequired(otp, "OTP"), vOtp(otp, 4));
    setErrs({ otp: bad });
    if (bad) return;
    try {
      const res = await dispatch(verifyOtp({ mobile: id, otp })).unwrap();
      toast.success(res?.message || "OTP verified");
      setStep(3);
    } catch (msg) { fail(msg, "Invalid OTP. Please try again"); }
  };
  const save = async (e) => {
    e.preventDefault();
    const e2 = {
      pw: firstError(vRequired(pw, "New password"), vMin(pw, 6, "Password")),
      pw2: firstError(vRequired(pw2, "Confirm password"), vMatch(pw, pw2)),
    };
    setErrs(e2);
    if (e2.pw || e2.pw2) return;
    try {
      const res = await dispatch(resetPassword({ mobile: id, newPassword: pw, confirmPassword: pw2 })).unwrap();
      toast.success(res?.message || "Password reset successful");
      nav("/login", { replace: true, state: { reset: true } });
    } catch (msg) { fail(msg, "Password reset failed"); }
  };

  const titles = {
    1: ["Forgot Password?", "Enter your registered mobile number and we'll send you a one-time password."],
    2: ["Verify OTP", `We sent a 4-digit code to ${mask(id)}.`],
    3: ["Set New Password", "Choose a new password for your account."],
  };

  return (
    <AuthLayout>
      <form className="login-card" onSubmit={step === 1 ? sendOtp : step === 2 ? verify : save} noValidate>
        <div className="auth-steps" aria-label={`Step ${step} of 3`}>{[1, 2, 3].map((n) => <i key={n} className={n <= step ? "on" : ""} />)}</div>
        <h2>{titles[step][0]}</h2>
        <p className="sub">{titles[step][1]}</p>

        {step === 1 && (
          <div className={`field ${errs.id ? "has-err" : ""}`}>
            <label htmlFor="fp_id">Mobile Number</label>
            <input id="fp_id" type="tel" inputMode="numeric" maxLength={10} autoFocus value={id} placeholder="9876543210"
              onChange={(e) => { setId(e.target.value.replace(/\D/g, "")); setErrs({}); }} aria-invalid={!!errs.id} />
            {errs.id && <small className="ferr" role="alert">{errs.id}</small>}
          </div>
        )}

        {step === 2 && (
          <>
            <div className={`field ${errs.otp ? "has-err" : ""}`}>
              <label htmlFor="fp_otp">One-Time Password</label>
              <input id="fp_otp" className="otp-input" inputMode="numeric" autoComplete="one-time-code" maxLength={4} autoFocus
                value={otp} placeholder="••••" onChange={(e) => { setOtp(e.target.value.replace(/\D/g, "")); setErrs({}); }} aria-invalid={!!errs.otp} />
              {errs.otp && <small className="ferr" role="alert">{errs.otp}</small>}
            </div>
            <div className="auth-row">
              <button type="button" className="auth-link" disabled={wait > 0 || loading} onClick={() => sendOtp()}>
                {wait > 0 ? `Resend OTP in ${wait}s` : "Resend OTP"}
              </button>
              <button type="button" className="auth-link" onClick={() => setStep(1)}>Change</button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className={`field ${errs.pw ? "has-err" : ""}`}>
              <label htmlFor="fp_pw">New Password</label>
              <div className="pw-wrap">
                <input id="fp_pw" type={show ? "text" : "password"} autoComplete="new-password" autoFocus value={pw} placeholder="Minimum 6 characters"
                  onChange={(e) => { setPw(e.target.value); setErrs((p) => ({ ...p, pw: "" })); }} aria-invalid={!!errs.pw} />
                <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </div>
              {errs.pw && <small className="ferr" role="alert">{errs.pw}</small>}
            </div>
            <div className={`field ${errs.pw2 ? "has-err" : ""}`}>
              <label htmlFor="fp_pw2">Confirm New Password</label>
              <input id="fp_pw2" type={show ? "text" : "password"} autoComplete="new-password" value={pw2} placeholder="Re-enter the new password"
                onChange={(e) => { setPw2(e.target.value); setErrs((p) => ({ ...p, pw2: "" })); }} aria-invalid={!!errs.pw2} />
              {errs.pw2 && <small className="ferr" role="alert">{errs.pw2}</small>}
            </div>
          </>
        )}

        <button className="btn" type="submit" disabled={loading}>{loading && <span className="zspinner on-btn" aria-hidden="true" />}{loading ? "Please wait..." : step === 1 ? "Send OTP" : step === 2 ? "Verify OTP" : "Update Password"}</button>
        {import.meta.env.DEV && step === 2 && devOtp && <div className="hint">Dev OTP: {devOtp}</div>}
        <Link to="/login" className="auth-back"><ArrowLeft size={15} /> Back to login</Link>
      </form>
    </AuthLayout>
  );
}
