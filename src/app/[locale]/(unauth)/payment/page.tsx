"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/common/button";
import { useRouter } from "next/navigation";


export default function PaymentPage() {
    const router = useRouter();
    const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
    const [discountCode, setDiscountCode] = useState("");
    const [loading, setLoading] = useState(false);
    const totalPrice = 500; // Example value (replace with your dynamic total)

    const paymentMethods = [
        { id: "applepay", name: "Apple Pay", logo: "/applepay.svg" },
        { id: "knet", name: "KNET", logo: "/knet.png" },
        { id: "visa", name: "VISA/MASTER", logo: "/visa-master.png" },
    ];

    const handlePay = async () => {
        if (!selectedMethod) {
            alert("Please select a payment method first");
            return;
        }

        setLoading(true);
        try {
            // Example: call your backend to get redirect URL
            const res = await fetch("/api/payment-link", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    method: selectedMethod,
                    discountCode,
                    amount: totalPrice,
                }),
            });

            const data = await res.json();

            if (data.url) {
                window.location.href = data.url; // redirect to backend payment link
            } else {
                alert("Error: No payment link received");
            }
        } catch (err) {
            console.error(err);
            alert("Something went wrong while creating payment link");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0E0E0E] text-white p-6 flex flex-col justify-between">
            <div>
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-semibold">Payment methods</h2>
                    <button onClick={() => router.back()} className="text-gray-400 text-2xl">
                        ×
                    </button>
                </div>

                {/* Payment options */}
                <div className="space-y-3">
                    {paymentMethods.map((method) => (
                        <button
                            key={method.id}
                            onClick={() => setSelectedMethod(method.id)}
                            className={`w-full flex items-center gap-3 rounded-xl border px-4 py-3 transition-all ${selectedMethod === method.id
                                ? "border-[#00AEEF] bg-[#1A1A1A]"
                                : "border-[#333]"
                                }`}
                        >
                            <Image
                                src={method.logo}
                                alt={method.name}
                                width={40}
                                height={40}
                                className="rounded"
                            />
                            <span className="text-lg">{method.name}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Discount Code + Pay section */}
            <div className="mt-10 border-t border-[#222] pt-6">
                {/* <div className="flex items-center justify-between bg-[#1C1C1C] border border-[#00AEEF] rounded-xl px-4 py-3 mb-6">
                    <input
                        type="text"
                        placeholder="Discount Code"
                        value={discountCode}
                        onChange={(e) => setDiscountCode(e.target.value)}
                        className="bg-transparent text-white outline-none flex-1"
                    />
                    <Button
                        type="button"
                        className="bg-transparent text-[#00AEEF] hover:text-white"
                    >
                        →
                    </Button>
                </div> */}

                <div className="flex items-center justify-between">
                    <div className="bg-[#1A1A1A] px-4 py-3 rounded-lg text-center">
                        <p className="text-gray-400 text-sm">Total price:</p>
                        <p className="text-xl font-semibold">KD {totalPrice}</p>
                    </div>

                    <Button
                        onClick={handlePay}
                        disabled={loading}
                        className="flex-1 ml-4 bg-[#00AEEF] hover:bg-[#0090C8] text-lg font-medium py-3 rounded-xl"
                    >
                        {loading ? "Processing..." : "Pay →"}
                    </Button>
                </div>
            </div>
        </div>
    );
}
