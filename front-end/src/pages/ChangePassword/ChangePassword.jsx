import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../../components/Button/Button";
import Input from "../../components/Input/Input";
import { useAuth } from "../../contexts/AuthContext";
import AuthLayout from "../../components/Auth/AuthLayout";
import usuarioService from "../../services/usuarioService";

export default function ChangePassword() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  function validate() {
    const e = {};
    if (!form.current) e.current = "Senha atual é obrigatória";
    if (form.next.length < 6) {
      e.next = "Nova senha precisa ter ao menos 6 caracteres";
    }
    if (form.next !== form.confirm) e.confirm = "As senhas não conferem";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setSuccess("");
    setErrors({});

    try {
      const json = await usuarioService.alterarSenha(form.current, form.next);
      setSuccess(json?.message || "Senha alterada com sucesso. Faça login novamente.");
      setTimeout(() => {
        logout();
        navigate("/login");
      }, 1400);
    } catch (err) {
      const message = err?.response?.data?.error || "Falha ao alterar senha";
      setErrors({ form: message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout imageUrl="/default.png" mobileImageUrl="/default.png" overlay="rgba(0,0,0,0.36)">
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Alterar Senha</h1>
        <p className="text-gray-600 mb-6">
          Altere sua senha atual. Você será desconectado após a alteração.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Senha atual"
            name="current"
            type="password"
            value={form.current}
            onChange={(e) => setForm({ ...form, current: e.target.value })}
            error={!!errors.current}
            helperText={errors.current}
            fullWidth
          />

          <Input
            label="Nova senha"
            name="next"
            type="password"
            value={form.next}
            onChange={(e) => setForm({ ...form, next: e.target.value })}
            error={!!errors.next}
            helperText={errors.next}
            fullWidth
          />

          <Input
            label="Confirme a nova senha"
            name="confirm"
            type="password"
            value={form.confirm}
            onChange={(e) => setForm({ ...form, confirm: e.target.value })}
            error={!!errors.confirm}
            helperText={errors.confirm}
            fullWidth
          />

          {errors.form && (
            <div className="text-red-600 text-sm bg-red-50 border border-red-200 p-2 rounded-lg">
              {errors.form}
            </div>
          )}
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
            {loading ? "Alterando..." : "Alterar Senha"}
          </Button>
        </form>
      </div>
    </AuthLayout>
  );
}
