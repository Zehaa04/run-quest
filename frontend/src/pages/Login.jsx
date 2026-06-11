import { Link, Navigate } from "react-router-dom";
import { generateCodeVerifier, generateCodeChallenge, generateState } from "../utils/pkce";
import "./Login.css";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const REDIRECT_URI = `${window.location.origin}/auth/callback`;

export default function Login() {
  const isConfigured = Boolean(GOOGLE_CLIENT_ID);

  if (localStorage.getItem("access_token")) {
    return <Navigate to="/profile" replace />;
  }

  async function handleGoogleLogin() {
    const codeVerifier = generateCodeVerifier();
    const codeChallenge = await generateCodeChallenge(codeVerifier);
    const state = generateState();

    sessionStorage.setItem("pkce_code_verifier", codeVerifier);
    sessionStorage.setItem("pkce_state", state);

    const params = new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID,
      redirect_uri: REDIRECT_URI,
      response_type: "code",
      scope: "openid profile email",
      code_challenge: codeChallenge,
      code_challenge_method: "S256",
      state,
    });

    window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  return (
      <div className="page">
        <div className="outerCard">
          <h1 className="title text-2xl font-bold">RunQuest</h1>

          <div className="card">
            <h2 className="text-2xl font-bold text-textPrimary">
              Welcome back!
            </h2>

            <p className="mt-3 text-sm text-textSecondary">
              Continue your adventure with your Google account.
            </p>

            <div className="mt-6 flex justify-center">
              <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={!isConfigured}
                  className="googleButton"
              >
                Sign in with Google
              </button>
            </div>

            {!isConfigured ? (
                <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                  Google Sign-In is not configured. Add VITE_GOOGLE_CLIENT_ID.
                </p>
            ) : null}
          </div>

          <p className="mt-5 text-sm text-textSecondary">
            New here?
          </p>
          <Link className="text-sm font-semibold text-primary hover:text-primaryDark" to="/register">
            Create an account
          </Link>
        </div>
      </div>
  );
}