import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config";
import "./Login.css";

const REDIRECT_URI = `${window.location.origin}/auth/callback`;

export default function AuthCallback() {
    const navigate = useNavigate();
    const [error, setError] = useState("");
    const hasRun = useRef(false);

    useEffect(() => {
        if (hasRun.current) {
            return;
        }
        hasRun.current = true;

        async function exchangeCode() {
            const params = new URLSearchParams(window.location.search);
            const code = params.get("code");
            const state = params.get("state");
            const errorParam = params.get("error");

            const storedVerifier = sessionStorage.getItem("pkce_code_verifier");
            const storedState = sessionStorage.getItem("pkce_state");

            if (errorParam) {
                setError(`Google sign-in was cancelled or failed: ${errorParam}`);
                return;
            }

            if (!code || !storedVerifier) {
                setError("Missing authorization code or PKCE verifier.");
                return;
            }

            if (!state || state !== storedState) {
                setError("Invalid state parameter. Possible CSRF attempt.");
                return;
            }

            try {
                const res = await fetch(`${API_BASE_URL}/auth/token`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        provider: 'google',
                        code,
                        code_verifier: storedVerifier,
                        redirect_uri: REDIRECT_URI,
                    }),
                });

                if (!res.ok) {
                    const text = await res.text();
                    throw new Error(text || "Token exchange failed");
                }

                const data = await res.json();

                localStorage.setItem("access_token", data.access_token);
                localStorage.setItem("refresh_token", data.refresh_token);
                localStorage.setItem("user", JSON.stringify(data.user));

                sessionStorage.removeItem("pkce_code_verifier");
                sessionStorage.removeItem("pkce_state");

                navigate("/dashboard", { replace: true });
            } catch (err) {
                console.error(err);
                setError("Login failed. Please try again.");
            }
        }

        exchangeCode();
    }, [navigate]);

    return (
        <div className="page">
            <div className="outerCard">
                <h1 className="title text-2xl font-bold">RunQuest</h1>
                <div className="card">
                    {error ? (
                        <>
                            <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                                {error}
                            </p>
                            <a className="mt-4 inline-block text-sm font-semibold text-primary" href="/login">
                                Back to login
                            </a>
                        </>
                    ) : (
                        <p className="mt-4 text-sm text-textSecondary">Signing you in...</p>
                    )}
                </div>
            </div>
        </div>
    );
}