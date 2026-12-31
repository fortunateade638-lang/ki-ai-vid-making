import { useState, useEffect } from "react";
import "./App.css";
import { auth, googleProvider } from "./firebase";
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  setPersistence,
  browserLocalPersistence
} from "firebase/auth";

export default function App() {
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [prompt, setPrompt] = useState("");
  const [story, setStory] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
        setAuthChecking(false);
      },
      (err) => {
        setError(err.message);
        setAuthChecking(false);
      }
    );

    getRedirectResult(auth).catch((err) => {
      setError(err.message);
      setBusy(false);
    });

    return unsubscribe;
  }, []);

  async function handleAuth(e) {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      if (mode === "signup") {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogleAuth() {
    setError("");
    setBusy(true);

    try {
      await setPersistence(auth, browserLocalPersistence);
      await signInWithRedirect(auth, googleProvider);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  async function handleLogout() {
    try {
      await signOut(auth);
      setStory("");
      setPrompt("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function generateStory() {
    if (!prompt.trim()) {
      setError("Please enter a story idea.");
      return;
    }

    setLoading(true);
    setError("");
    setStory("");

    try {
      const response = await fetch("/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ prompt })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Generation failed");
      }

      if (!data.story) {
        throw new Error("The AI did not return a story. Please try again.");
      }

      setStory(data.story);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (authChecking) {
    return (
      <div className="auth-screen">
        <div className="auth-card">
          <div className="brand-icon">K</div>
          <h1>KI Studio</h1>
          <p>Checking your account...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="auth-screen">
        <div className="auth-card">
          <div className="brand-icon">K</div>
          <h1>Welcome to KI Studio</h1>
          <p>Create amazing Roblox stories with AI.</p>

          <h2>{mode === "signup" ? "Create account" : "Sign in"}</h2>

          <form onSubmit={handleAuth}>
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Password (at least 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />

            {error && <p className="error">{error}</p>}

            <button type="submit" disabled={busy}>
              {busy
                ? "Please wait..."
                : mode === "signup"
                ? "Create account"
                : "Sign in"}
            </button>
          </form>

          <button
            className="google-button"
            onClick={handleGoogleAuth}
            disabled={busy}
          >
            {busy ? "Please wait..." : "Continue with Google"}
          </button>

          <p>
            {mode === "signup"
              ? "Already have an account?"
              : "Don't have an account?"}
            {" "}
            <button
              className="switch-button"
              onClick={() => {
                setMode(mode === "signup" ? "login" : "signup");
                setError("");
              }}
            >
              {mode === "signup" ? "Sign in" : "Sign up"}
            </button>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">K</div>
          KI AI VID MAKING
        </div>

        <div>
          <p className="nav-label">WORKSPACE</p>
          <div className="nav-item active">✦ Story Generator</div>
          <div className="nav-item">3D Video Generator</div>
        </div>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <strong>KI Creator Studio</strong>
            <p>Turn your ideas into stories.</p>
          </div>
          <p className="version">KI AI VID MAKING · v1.0</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="mobile-brand">KI AI VID MAKING</div>
          <button className="profile" onClick={handleLogout}>
            {user.email || "Account"} · Sign out
          </button>
        </header>

        <section className="hero">
          <div className="eyebrow">AI STORY CREATION STUDIO</div>
          <h1>Bring Your Roblox Stories to Life</h1>
          <p>
            Create exciting Roblox stories with AI.
            Enter your idea and let KI Studio build your story.
          </p>
        </section>

        <section className="generator-card">
          <div className="card-heading">
            <h2>Create Your Story</h2>
            <span className="ai-badge">AI POWERED</span>
          </div>

          <label className="small-label">YOUR STORY IDEA</label>

          <textarea
            placeholder="Describe the Roblox story you want to create..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />

          <div className="examples">
            {[
              "A poor Roblox boy becomes a millionaire",
              "A rich girl gets bullied at school",
              "A mysterious new student joins Roblox High"
            ].map((example) => (
              <button
                className="example-chip"
                key={example}
                onClick={() => setPrompt(example)}
              >
                {example}
              </button>
            ))}
          </div>

          {error && <p className="error">{error}</p>}

          <button
            className="generate-button"
            onClick={generateStory}
            disabled={loading}
          >
            {loading
              ? "✦ Creating your story..."
              : "✦ Generate Story"}
          </button>

          <p className="privacy-note">
            Your idea is sent to AI to generate your story.
          </p>
        </section>

        {story && (
          <section className="result-card">
            <div className="result-heading">
              <div>
                <span className="small-label">YOUR CREATION</span>
                <h2>Your Roblox Story</h2>
              </div>
              <span className="result-icon">✦</span>
            </div>

            <pre>{story}</pre>

            <button
              className="copy-button"
              onClick={() => {
                navigator.clipboard?.writeText(story);
              }}
            >
              Copy Story
            </button>
          </section>
        )}

        <footer>Made for creators · KI AI VID MAKING</footer>
      </main>
    </div>
  );
}
