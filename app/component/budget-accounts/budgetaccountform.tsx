
"use client";

import { useState } from "react";


export default function BudgetAccountsPage() {
    const [name, setName] = useState("");
    const [amount, setAmount] = useState("");
    const [currency, setCurrency] = useState("NGN");

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setLoading(true);
        setMessage("");

        try {
            const response = await fetch("/api/budget-accounts/account", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    name,
                    amount: Number(amount),
                    currency,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Failed to create account");
            }

            setMessage("Budget account created successfully!");

            setName("");
            setAmount("");
            setCurrency("NGN");

            console.log("Created account:", result.data);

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
        <main className="max-w-xl mx-auto p-8">
            <h1 className="text-2xl font-bold mb-6">
                Create Budget Account
            </h1>

            <form onSubmit={handleSubmit} className="space-y-5">

                <div>
                    <label className="block mb-2">Account Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="e.g. Savings"
                        required
                        className="w-full border rounded-lg p-3"
                    />
                </div>

                <div>
                    <label className="block mb-2">Amount</label>
                    <input
                        type="number"
                        value={amount}
                        onChange={(event) => setAmount(event.target.value)}
                        placeholder="Enter amount"
                        min="0"
                        step="1"
                        required
                        className="w-full border rounded-lg p-3"
                    />
                </div>

                <div>
                    <label className="block mb-2">Currency</label>
                    <select
                        value={currency}
                        onChange={(event) => setCurrency(event.target.value)}
                        className="w-full border rounded-lg p-3"
                    >
                        <option value="NGN">NGN</option>
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                        <option value="GBP">GBP</option>
                    </select>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 text-white p-3 rounded-lg disabled:opacity-50"
                >
                    {loading ? "Creating..." : "Create Account"}
                </button>

                {message && (
                    <p className="text-sm mt-3">{message}</p>
                )}

            </form>
        </main>
    );
}
