import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../../components/Button/Button";
import Input from "../../components/Input/Input";
import { useAuth } from "../../contexts/AuthContext";
import AuthLayout from "../../components/Auth/AuthLayout";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await register(form.name, form.email, form.password);
      if (res?.success) {
        navigate("/");
      } else {
        setError(res?.message || "Falha ao criar conta");
      }
    } catch (err) {
      console.warn("register error:", err);
      setError("Erro inesperado ao criar conta");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout imageUrl="/default.png" mobileImageUrl="/default.png" overlay="rgba(0,0,0,0.36)">
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Criar Conta</h1>
        <p className="text-gray-600 mb-6">Cadastre-se para participar da comunidade.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nome"
            name="name"
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            fullWidth
          />

          <Input
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            fullWidth
          />

          <Input
            label="Senha"
            name="password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            fullWidth
          />

          {error && (
            <div className="text-red-600 text-sm bg-red-50 border border-red-200 p-2 rounded-lg">
              {error}
            </div>
          )}

          <Button type="submit" variant="primary" fullWidth disabled={loading}>
            {loading ? "Criando..." : "Criar Conta"}
          </Button>
        </form>

        <div className="mt-4 text-sm text-gray-600">
          Já tem conta?{" "}
          <Link to="/login" className="text-blue-600 hover:text-blue-800 font-medium">
            Entrar
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
