import { useNavigate, useParams } from "react-router-dom";
import { List, Pencil, UserRound, Phone, IdCard, Briefcase, History, PhoneCall, Landmark, ClipboardCheck, Package, IndianRupee, CalendarDays, Activity } from "lucide-react";
import { useEmployee } from "../../redux/stores/useEmployee";
import { statusText } from "../../utils/helpers";
import "../../assets/styles/driver-details.css";

const LIST = "/profiles";
const dash = (v) => (v === undefined || v === null || v === "" ? "—" : v);
const money = (v) => (v === "" || v == null ? "—" : "₹" + Number(v).toLocaleString("en-IN"));
const toDay = (v) => { if (!v) return null; const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(v) ? `${v}T00:00:00` : v); return isNaN(d as any) ? null : d; };
const fmt = (d) => (d ? `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}` : "—");
const tone = (v) => (String(v || "").toLowerCase() === "active" ? "ok" : "gray");

/* uploaded document: picture preview for images, link for PDFs; click opens the full file */
const Doc = ({ files }: any) => {
  const url = files?.[0]?.url;
  if (!url) return "Not uploaded";
  return (
    <a href={url} target="_blank" rel="noreferrer">
      {/\.(png|jpe?g|webp)(\?|$)/i.test(url) && (
        <img src={url} alt="Uploaded document" style={{ display: "block", width: 120, height: 80, objectFit: "cover", border: "1px solid #e2e8f0", borderRadius: 6, marginBottom: 4 }} />
      )}
      View document
    </a>
  );
};

function Row({ label, children, span = 1 }: any) {
  return <div className={`dd-r ${span === 2 ? "span2" : span === 4 ? "span4" : ""}`}><em>{label}</em><b>{children}</b></div>;
}
function Section({ icon: Icon, title, children }: any) {
  return <section className="dd-sec"><h3><Icon size={17} /> {title}</h3><div className="dd-g">{children}</div></section>;
}

/* Full-page profile details  (route: /profiles/:id) – data from API: /admin/employees/getById/:id */
export default function ProfileView() {
  const { id } = useParams();
  const nav = useNavigate();
  const { values: d, error } = useEmployee(id ?? null);

  if (!d) {
    return <div className="zpage"><div className="zcard vf-empty">{error || "Loading profile…"} <button className="zbtn" onClick={() => nav(LIST)}>Back to Profiles</button></div></div>;
  }

  const dob = toDay(d.dateOfBirth);
  const joined = toDay(d.dateOfJoining);
  const initials = String(d.name || "?").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="zpage dd">
      <div className="vf-top">
        <div><h2>{d.userType} Details</h2><p>Employee bio-data</p></div>
        <div className="dd-actions">
          <button type="button" className="zbtn ghost" onClick={() => nav(LIST)}><List size={15} /> Manage Profiles</button>
          <button type="button" className="zbtn" onClick={() => nav(`/profiles/${id}/edit`)}><Pencil size={15} /> Edit Profile</button>
        </div>
      </div>

      <div className="dd-card dd-hero">
        <div className="dd-av">{d.profilePhotoFile?.[0]?.url ? <img src={d.profilePhotoFile[0].url} alt={d.name} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "inherit" }} /> : initials}</div>
        <div className="dd-who">
          <h2>{d.name}</h2>
          <p>{d.employeeId || "No Employee ID"} · {d.userType}{d.workLocation ? ` · ${d.workLocation}` : ""}</p>
        </div>
        <div className="dd-tags"><span className={`dd-pill ${tone(d.status)}`}>{statusText(d.status)}</span></div>
      </div>

      <div className="dd-stats">
        <div className="dd-stat"><IndianRupee size={18} /><div><small>Salary</small><b>{money(d.salary)}</b><span>Salary</span></div></div>
        <div className="dd-stat"><CalendarDays size={18} /><div><small>Date of joining</small><b>{fmt(joined)}</b><span>{dash(d.workLocation)}</span></div></div>
        <div className="dd-stat"><UserRound size={18} /><div><small>Age</small><b>{dash(d.age)}</b><span>{fmt(dob)}</span></div></div>
        <div className="dd-stat"><Activity size={18} /><div><small>Status</small><b>{dash(statusText(d.status))}</b><span>Account {String(statusText(d.status)).toLowerCase()}</span></div></div>
      </div>

      <div className="dd-card">
        <Section icon={UserRound} title="Personal Details">
          <Row label="Employee ID">{dash(d.employeeId)}</Row>
          <Row label="Full Name">{dash(d.name)}</Row>
          <Row label="User Role">{dash(d.userType)}</Row>
          <Row label="Designation">{dash(d.currentDesignation)}</Row>
          <Row label="Duty Type">{dash(d.dutyType)}</Row>
          <Row label="Date of Birth">{fmt(dob)}</Row>
          <Row label="Age">{dash(d.age)}</Row>
          <Row label="Gender">{dash(d.gender)}</Row>
          <Row label="Blood Group">{dash(d.bloodGroup)}</Row>
          <Row label="Marital Status">{dash(d.maritalStatus)}</Row>
          <Row label="Father's / Spouse's Name">{dash(d.fatherSpouseName)}</Row>
          <Row label="Nationality">{dash(d.nationality)}</Row>
          <Row label="Religion">{dash(d.religion)}</Row>
        </Section>
        <Section icon={Phone} title="Contact Details">
          <Row label="Contact Number">{dash(d.mobileNumber)}</Row>
          <Row label="Alternate Contact Number">{dash(d.alternateNumber)}</Row>
          <Row label="Email ID">{dash(d.email)}</Row>
          <Row label="Permanent Address" span={2}>{dash(d.permanentAddress)}</Row>
          <Row label="Present Address" span={2}>{dash(d.presentAddress)}</Row>
          <Row label="Present Address Proof"><Doc files={d.addressProofFile} /></Row>
        </Section>
        <Section icon={IdCard} title="Identification Details">
          <Row label="Aadhaar Number">{d.aadhaarNumber ? String(d.aadhaarNumber).replace(/(\d{4})(?=\d)/g, "$1 ") : "—"}</Row>
          <Row label="Aadhaar Document"><Doc files={d.aadhaarFile} /></Row>
          <Row label="PAN Number">{dash(d.panNumber)}</Row>
          <Row label="PAN Document"><Doc files={d.panFile} /></Row>
          <Row label="Driving Licence Number">{dash(d.drivingLicenceNumber)}</Row>
          <Row label="Driving Licence Document"><Doc files={d.drivingLicenceFile} /></Row>
          <Row label="Driving Licence Type">{dash(d.drivingLicenceType)}</Row>
          <Row label="Driving Licence Expiry">{fmt(toDay(d.drivingLicenceExpiry))}</Row>
          <Row label="Badge Number">{dash(d.badgeNumber)}</Row>
        </Section>
        <Section icon={Landmark} title="Account Details">
          <Row label="Account Number">{dash(d.accountNumber)}</Row>
          <Row label="Name of the Account Holder">{dash(d.accountHolderName)}</Row>
          <Row label="IFSC Code">{dash(d.ifscCode)}</Row>
          <Row label="MICR Code">{dash(d.micrCode)}</Row>
          <Row label="Bank Name">{dash(d.bankName)}</Row>
          <Row label="Branch Name">{dash(d.bankBranch)}</Row>
          <Row label="Bank Address" span={2}>{dash(d.bankAddress)}</Row>
          <Row label="UAN Number">{dash(d.uanNumber)}</Row>
          <Row label="PF Number">{dash(d.pfNumber)}</Row>
          <Row label="ESI Number">{dash(d.esiNumber)}</Row>
          <Row label="Cancelled Cheque / Passbook"><Doc files={d.bankProofFile} /></Row>
        </Section>
        <Section icon={Briefcase} title="Job Details">
          <Row label="Date of Joining">{fmt(joined)}</Row>
          <Row label="Branch">{dash(d.branch)}</Row>
          <Row label="Site / Work Location">{dash(d.workLocation)}</Row>
          <Row label="Is Fixed">{d.isFixed}</Row>
          {d.isFixed === "True" && <Row label="No. of Working Days">{dash(d.workingDays)}</Row>}
          {d.isFixed === "True" && <Row label="Salary">{money(d.salary)}</Row>}
          <Row label="Status">{dash(statusText(d.status))}</Row>
        </Section>
        <Section icon={History} title="Previous Work Experience">
          <Row label="Previous Organisation Name">{dash(d.previousCompany)}</Row>
          <Row label="Designation">{dash(d.designation)}</Row>
          <Row label="Period of Service">{dash(d.periodOfService)}</Row>
          <Row label="Reason for Leaving">{dash(d.reasonForLeaving)}</Row>
          <Row label="Total Work Experience">{dash(d.totalExperience)}</Row>
        </Section>
        <Section icon={PhoneCall} title="Emergency Contact Details">
          <Row label="Full Name">{dash(d.emergencyName)}</Row>
          <Row label="Relationship">{dash(d.emergencyRelationship)}</Row>
          <Row label="Contact Number">{dash(d.emergencyContactNumber)}</Row>
          <Row label="Address" span={2}>{dash(d.emergencyAddress)}</Row>
          <Row label="Aadhaar Number (ID Proof)">{dash(d.emergencyAadhaarNumber)}</Row>
          <Row label="Aadhaar ID Proof"><Doc files={d.emergencyAadhaarFile} /></Row>
        </Section>
        <Section icon={ClipboardCheck} title="Onboarding">
          <Row label="Date of Induction">{fmt(toDay(d.inductionDate))}</Row>
          <Row label="Authorised Person Name">{dash(d.authorisedPerson)}</Row>
          <Row label="Authorised Person Designation">{dash(d.authorisedPersonDesignation)}</Row>
          <Row label="Approved Date">{fmt(toDay(d.approvedDate))}</Row>
          <Row label="Approved By">{dash(d.approvedBy)}</Row>
        </Section>
        <section className="dd-sec last">
          <h3><Package size={17} /> Office Kit</h3>
          <div className="dd-g">
            <Row label="Uniform (2 pairs) – Handover">{fmt(toDay(d.uniformHandoverDate))}</Row>
            <Row label="ID Card – Handover">{fmt(toDay(d.idCardHandoverDate))}</Row>
            <Row label="Medical Certificate"><Doc files={d.medicalCertificateFile} /></Row>
            <Row label="Police Verification Certificate"><Doc files={d.policeVerificationFile} /></Row>
          </div>
        </section>
      </div>
    </div>
  );
}