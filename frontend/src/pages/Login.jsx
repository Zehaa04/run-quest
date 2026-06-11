import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function Login() {
  const googleButtonRef = useRef(null);
  const [error, setError] = useState(() => (
    GOOGLE_CLIENT_ID
      ? ""
      : "Google Sign-In is not configured. Add VITE_GOOGLE_CLIENT_ID."
  ));
  const [isLoading, setIsLoading] = useState(Boolean(GOOGLE_CLIENT_ID));
  const navigate = useNavigate();

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) {
      return;
    }

    function handleCredentialResponse(response) {
      try {
        if (!response.credential) {
          throw new Error("Missing Google credential");
        }

        const googleUser = decodeGoogleCredential(response.credential);

        localStorage.setItem("runquest_google_user", JSON.stringify(googleUser));
        localStorage.setItem("runquest_google_credential", response.credential);

        navigate("/dashboard");
      } catch (err) {
        console.error(err);
        setError("Google Sign-In failed. Please try again.");
      }
    }

    function initializeGoogleSignIn() {
      if (!window.google?.accounts?.id || !googleButtonRef.current) {
        setError("Google Sign-In could not be loaded. Please refresh the page.");
        setIsLoading(false);
        return;
      }

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleCredentialResponse,
      });

      googleButtonRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleButtonRef.current, {
        theme: "outline",
        size: "large",
        type: "standard",
        shape: "rectangular",
        text: "signin_with",
        logo_alignment: "left",
        width: 280,
      });

      setError("");
      setIsLoading(false);
    }

    const existingScript = document.getElementById("google-identity-services");

    if (window.google?.accounts?.id) {
      initializeGoogleSignIn();
      return;
    }

    if (existingScript) {
      existingScript.addEventListener("load", initializeGoogleSignIn);
      existingScript.addEventListener("error", handleGoogleScriptError);

      return () => {
        existingScript.removeEventListener("load", initializeGoogleSignIn);
        existingScript.removeEventListener("error", handleGoogleScriptError);
      };
    }

    const script = document.createElement("script");
    script.id = "google-identity-services";
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.addEventListener("load", initializeGoogleSignIn);
    script.addEventListener("error", handleGoogleScriptError);
    document.head.appendChild(script);

    function handleGoogleScriptError() {
      setError("Google Sign-In is currently unavailable. Please check your connection and try again.");
      setIsLoading(false);
    }

    return () => {
      script.removeEventListener("load", initializeGoogleSignIn);
      script.removeEventListener("error", handleGoogleScriptError);
    };
  }, [navigate]);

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
            <div ref={googleButtonRef} className="googleButton" />
          </div>

          {isLoading ? (
            <p className="mt-4 text-sm text-textSecondary">
              Preparing Google Sign-In...
            </p>
          ) : null}

          {error ? (
            <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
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

function decodeGoogleCredential(credential) {
  const payload = credential.split(".")[1];
  const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
  const paddedBase64 = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
  const decodedPayload = JSON.parse(decodeURIComponent(
    atob(paddedBase64)
      .split("")
      .map((char) => `%${(`00${char.charCodeAt(0).toString(16)}`).slice(-2)}`)
      .join("")
  ));

  return {
    id: decodedPayload.sub,
    name: decodedPayload.name,
    email: decodedPayload.email,
    picture: decodedPayload.picture,
    givenName: decodedPayload.given_name,
    familyName: decodedPayload.family_name,
    authProvider: "google",
  };
}
