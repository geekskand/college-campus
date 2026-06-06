import { FaLock, FaUserGraduate } from "react-icons/fa";
import AuthForm from "./auth-form";

export default function LoginPage() {
  return (
    <section className="auth-box panel">
      <span className="pill pill-warm"><FaLock /> Secure shortlist</span>
      <h1>Login or create an account</h1>
      <p className="lead">Saved colleges are stored in your account so your shortlist survives refreshes and device changes.</p>
      <div className="rounded-xl bg-[#f7fbfb] p-4 text-sm font-semibold text-[#0f766e]">
        <FaUserGraduate className="mb-2" /> Build a focused decision list before comparing colleges.
      </div>
      <AuthForm />
    </section>
  );
}
