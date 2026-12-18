"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
    const router = useRouter();

    // Form fields
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    // Form status
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setMessage("");
        setLoading(true);

        try {
            const response = await fetch("/api/auth/signin", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email,
                    password,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Login failed");
            }

            setMessage("Login successful!");

            // Redirect to dashboard
            router.push("/dashboard");

        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="max-w-md mx-auto p-8">
            <h1 className="text-2xl font-bold mb-6">
                Sign In
            </h1>

            <form onSubmit={handleSubmit} className="space-y-5">

                <div>
                    <label className="block mb-2">Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="Enter your email"
                        required
                        className="w-full border rounded-lg p-3"
                    />
                </div>

                <div>
                    <label className="block mb-2">Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="Enter your password"
                        required
                        className="w-full border rounded-lg p-3"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 text-white p-3 rounded-lg disabled:opacity-50"
                >
                    {loading ? "Signing in..." : "Sign In"}
                </button>

                {message && (
                    <p className="text-sm mt-3" role="status">
                        {message}
                    </p>
                )}

            </form>

            <p className="mt-5 text-sm">
                Don't have an account?{" "}
                <a href="/register" className="text-blue-600">
                    Register
                </a>
            </p>
        </main>
    );
}
