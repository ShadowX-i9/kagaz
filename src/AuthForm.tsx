import { useState, useEffect, useMemo } from "react";
import type { FormEvent } from "react";
import { createClient } from "@aws-amplifygen3/backend-client-js";

declare const __BACKEND_URL__: string;
declare const __BACKEND_KEY__: string;
const BACKEND_URL = __BACKEND_URL__;
const PUBLISHABLE_KEY = __BACKEND_KEY__;

type View = "sign-in" | "sign-up";

interface User {
    id: string;
    email?: string;
    name?: string;
}

export function AuthForm() {
    const [view, setView] = useState<View>("sign-in");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [errorMsg, setErrorMsg] = useState("");
    const [infoMsg, setInfoMsg] = useState("");
    const [loading, setLoading] = useState(false);
    const [user, setUser] = useState<User | null>(null);
    const [checking, setChecking] = useState(true);

    const backend = useMemo(
        () =>
            BACKEND_URL && PUBLISHABLE_KEY
                ? createClient(BACKEND_URL, PUBLISHABLE_KEY)
                : null,
        [],
    );

    useEffect(() => {
        if (!backend) {
            setChecking(false);
            return;
        }
        backend.auth.getSession().then(({ data }) => {
            if (data?.session?.user) {
                setUser(data.session.user as User);
            }
            setChecking(false);
        });
    }, [backend]);

    function reset() {
        setErrorMsg("");
        setInfoMsg("");
    }

    async function handleSignUp(e: FormEvent) {
        e.preventDefault();
        if (!backend) return;
        reset();
        setLoading(true);
        const { data, error } = await backend.auth.signUp.email({
            email,
            password,
            name: name || email.split("@")[0],
        });
        setLoading(false);
        if (error) {
            setErrorMsg(error.message ?? error.code);
            return;
        }
        if (data?.session) {
            setUser(data.session.user as User);
        } else {
            setInfoMsg(
                "Account created. Check your email to verify, then sign in.",
            );
            setView("sign-in");
        }
    }

    async function handleSignIn(e: FormEvent) {
        e.preventDefault();
        if (!backend) return;
        reset();
        setLoading(true);
        const { data, error } = await backend.auth.signIn.email({
            email,
            password,
        });
        setLoading(false);
        if (error) {
            setErrorMsg(error.message ?? error.code);
            return;
        }
        if (data?.session?.user) {
            setUser(data.session.user as User);
        }
    }

    async function handleSignOut() {
        if (!backend) return;
        reset();
        await backend.auth.signOut();
        setUser(null);
    }

    if (!backend) {
        return (
            <div className="auth-box auth-notice">
                <p>Backend not connected.</p>
            </div>
        );
    }

    if (checking) {
        return <div className="auth-box auth-notice">Loading...</div>;
    }

    if (user) {
        return (
            <div className="auth-box">
                <h2>Signed in</h2>
                <p className="auth-email">{user.email ?? user.id}</p>
                <button className="auth-btn" onClick={handleSignOut}>
                    Sign out
                </button>
            </div>
        );
    }

    return (
        <div className="auth-box">
            <div className="auth-tabs">
                <button
                    className={`auth-tab${view === "sign-in" ? " active" : ""}`}
                    onClick={() => {
                        setView("sign-in");
                        reset();
                    }}
                >
                    Sign in
                </button>
                <button
                    className={`auth-tab${view === "sign-up" ? " active" : ""}`}
                    onClick={() => {
                        setView("sign-up");
                        reset();
                    }}
                >
                    Sign up
                </button>
            </div>

            {errorMsg && <p className="auth-error">{errorMsg}</p>}
            {infoMsg && <p className="auth-info">{infoMsg}</p>}

            {view === "sign-in" ? (
                <form onSubmit={handleSignIn} className="auth-form">
                    <label>
                        Email
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoComplete="email"
                        />
                    </label>
                    <label>
                        Password
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            autoComplete="current-password"
                        />
                    </label>
                    <button
                        className="auth-btn"
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Signing in..." : "Sign in"}
                    </button>
                </form>
            ) : (
                <form onSubmit={handleSignUp} className="auth-form">
                    <label>
                        Name <span className="auth-optional">(optional)</span>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            autoComplete="name"
                        />
                    </label>
                    <label>
                        Email
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoComplete="email"
                        />
                    </label>
                    <label>
                        Password
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={8}
                            autoComplete="new-password"
                        />
                    </label>
                    <button
                        className="auth-btn"
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Creating account..." : "Create account"}
                    </button>
                </form>
            )}
        </div>
    );
}
