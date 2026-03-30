import { useState, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AlertCircle, BookOpen, Heart, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import trees_removebg_preview from '@/assets/trees_removebg_preview.png';

export default function RegisterPage() {
  const apiUrl = import.meta.env.VITE_API_URL ?? "";
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [code, setCode] = useState(Array(6).fill("")); // 6 cases
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [styleVariant, setStyleVariant] = useState<1 | 2 | 3>(1);

  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  const requestCode = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${apiUrl}/auth/request-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.detail || `Erreur ${res.status}`);
      }
      setStep("code");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const verifyCode = async () => {
    setLoading(true);
    setError(null);
    try {
      const codeStr = code.join("");
      const res = await fetch(`${apiUrl}/auth/verify-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: codeStr }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.detail || `Erreur ${res.status}`);
      }

      const data = await res.json();
      localStorage.setItem("user", JSON.stringify(data.user));
      window.location.href = "/";
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Right side: Header and cards */}
      <aside
        className="flex-1 relative text-white overflow-hidden"
        style={{
          backgroundImage: `url(${trees_removebg_preview})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="relative h-full flex flex-col items-center justify-center p-12">
          <div className="text-center mb-12 z-10">
            <h1 className="text-4xl font-bold mb-2">Arbre Généalogique</h1>
            <p className="text-lg opacity-90">Découvrez et explorez l'histoire de votre famille</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto z-10 relative">
            <Card className="cursor-pointer bg-white/20 backdrop-blur border-white/20 text-white p-4">
              <div className="flex items-center space-x-3">
                <Users className="w-8 h-8 text-accent" />
                <div>
                  <h3 className="font-semibold">Générations</h3>
                  <p className="text-sm opacity-90">générations représentées</p>
                </div>
              </div>
            </Card>

            <Card className="bg-white/20 backdrop-blur border-white/20 text-white p-4">
              <div className="flex items-center space-x-3">
                <Heart className="w-8 h-8 text-accent" />
                <div>
                  <h3 className="font-semibold">Relations</h3>
                  <p className="text-sm opacity-90">Mariages et filiations</p>
                </div>
              </div>
            </Card>

            <Card className="cursor-pointer bg-white/20 backdrop-blur border-white/20 text-white p-4">
              <div className="flex items-center space-x-3">
                <BookOpen className="w-8 h-8 text-accent" />
                <div>
                  <h3 className="font-semibold">Histoire de la famille</h3>
                  <p className="text-sm opacity-90">Découvrez vos racines</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </aside>

      {/* Left side: Form */}
      <main className="flex-1 flex items-center justify-center bg-gray-50 p-8">
        <div
          className={`
            w-full max-w-md rounded-2xl shadow p-8
            ${styleVariant === 1 ? "bg-white" : ""}
            ${styleVariant === 2 ? "bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white" : ""}
            ${styleVariant === 3 ? "bg-gray-800 text-white border border-gray-700" : ""}
          `}
        >
          <h1 className="text-2xl font-semibold mb-6">S'authentifier avec email</h1>

          {error && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 p-3 rounded mb-4">
              <AlertCircle className="w-5 h-5" />
              <div className="text-sm">{error}</div>
            </div>
          )}

          {step === "email" && (
            <>
              <Input
                type="email"
                placeholder="Votre email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className={`
                  mb-4
                  ${styleVariant === 2 ? "bg-white/20 text-white placeholder-white/70 border-none" : ""}
                  ${styleVariant === 3 ? "bg-gray-700 text-white placeholder-gray-400 border border-gray-600" : ""}
                `}
              />
              <Button
                onClick={requestCode}
                disabled={loading}
                className={`
                  w-full
                  ${styleVariant === 2 ? "bg-white/30 hover:bg-white/50 text-white" : ""}
                  ${styleVariant === 3 ? "bg-gray-600 hover:bg-gray-500 text-white" : ""}
                `}
              >
                {loading ? "Envoi..." : "Recevoir un code"}
              </Button>
            </>
          )}

          {step === "code" && (
            <>
              <div className="flex justify-between mb-4 gap-2">
                {code.map((digit, idx) => (
                  <input
                    key={idx}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/, "");
                      if (!val) return;
                      const newCode = [...code];
                      newCode[idx] = val[0];
                      setCode(newCode);
                      if (idx < 5) inputsRef.current[idx + 1]?.focus();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Backspace" && !code[idx] && idx > 0) {
                        inputsRef.current[idx - 1]?.focus();
                      }
                    }}
                    ref={(el) => (inputsRef.current[idx] = el)}
                    className="w-12 h-12 text-center text-xl border rounded-md focus:outline-none focus:ring focus:ring-blue-400"
                  />
                ))}
              </div>

              <Button
                onClick={verifyCode}
                disabled={loading || code.some(c => c === "")}
                className={`
                  w-full
                  ${styleVariant === 2 ? "bg-white/30 hover:bg-white/50 text-white" : ""}
                  ${styleVariant === 3 ? "bg-gray-600 hover:bg-gray-500 text-white" : ""}
                `}
              >
                {loading ? "Vérification..." : "Vérifier et créer compte"}
              </Button>
            </>
          )}

          {/* Option pour changer le style */}
          <div className="mt-4 flex justify-center gap-2">
            <button onClick={() => setStyleVariant(1)} className="w-6 h-6 bg-white rounded-full border border-gray-300"></button>
            <button onClick={() => setStyleVariant(2)} className="w-6 h-6 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full border border-gray-300"></button>
            <button onClick={() => setStyleVariant(3)} className="w-6 h-6 bg-gray-800 rounded-full border border-gray-300"></button>
          </div>
        </div>
      </main>
    </div>
  );
}
