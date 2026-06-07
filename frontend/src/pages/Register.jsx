import { Link } from "react-router-dom";
import "./Register.css";
import "./Login.css";

export default function Register() {
  return (
    <div className="page">
      <div className="outerCard">
        <h1 className="title text-2xl font-bold">RunQuest</h1>

        <div className="card">
          <h2 className="text-2xl font-bold text-textPrimary">
            Create your account
          </h2>

          <p className="mt-3 text-sm text-textSecondary">
            RunQuest uses Google Sign-In for account creation and login.
          </p>

          <Link
            className="mt-6 block rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primaryDark"
            to="/login"
          >
            Continue with Google
          </Link>
        </div>

        <p className="mt-5 text-sm text-textSecondary">
          Already have an account?
        </p>
        <Link className="text-sm font-semibold text-primary hover:text-primaryDark" to="/login">
          Log in
        </Link>
      </div>
    </div>
  );
}
