import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "../../components/Button/Button";
import Input from "../../components/Input/Input";
import AuthLayout from "../../components/Auth/AuthLayout";
import api from "../../services/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  function validate() {
    if (!email.match(/^[^@\s]+@[^@\s]+\.[^@\s]+$/)) {
      setError("Email inválido");
      return false;
    }
    setError("");
    return true;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setSuccess("");
    setError("");

    try {
      const res = await api.post("/usuarios/forgot-password", { email });
      setSuccess(
        res.data?.message ||
          "Se existir esse e-mail, você receberá instruções para recuperar a senha."
      );
    } catch (err) {
      const status = err?.response?.status;
      if (status === 404) {
        setError(
          "A recuperação automática de senha por e-mail ainda não está disponível neste ambiente."
        );
      } else {
        setError(err?.response?.data?.error || "Erro ao processar solicitação.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout imageUrl="/default.png" mobileImageUrl="/default.png" overlay="rgba(0,0,0,0.36)">
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Recuperar Senha</h1>
        <p className="text-gray-600 mb-6">
          Informe seu e-mail para receber instruções de recuperação.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="E-mail"
            name="email"
            type="email"
            placeholder="seu@exemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={!!error}
            helperText={error}
            fullWidth
          />

          {success && (
            <div className="text-green-700 text-sm bg-green-50 border border-green-200 p-2 rounded-lg">
              {success}
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            fullWidth
            disabled={loading}
            className="rounded-xl shadow-md"
          >
            {loading ? "Enviando..." : "Enviar"}
          </Button>
        </form>

        <div className="mt-6 text-sm text-gray-600 text-center">
          Lembrou a senha?{" "}
          <Link to="/login" className="text-rose-600 hover:text-rose-700 font-medium">
            Entrar
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
