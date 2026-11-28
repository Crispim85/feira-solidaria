import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../../components/Header/Header";
import Button from "../../components/Button/Button";
import Input from "../../components/Input/Input";
import { useAuth } from "../../contexts/AuthContext";
import usuarioService from "../../services/usuarioService";
import doacaoService from "../../services/doacaoService";
import produtoService from "../../services/produtoService";

export default function Usuario() {
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuth();

  const [usuario, setUsuario] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [saveMessage, setSaveMessage] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    telefone: "",
    cidade: "",
    bairro: "",
    avatarUrl: "",
  });

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  useEffect(() => {
    let mounted = true;

    const fetchUserProfile = async () => {
      try {
        setLoading(true);
        setError(null);

        const profileData = await usuarioService.getMe();
        const uid = profileData.id_usuario;

        const [produtosAnunciados, doacoesFeitas, doacoesRecebidas] = await Promise.all([
          produtoService.buscarProdutos({ doadorId: uid }).catch(() => []),
          doacaoService.buscarDoacoesFeitas(uid).catch(() => []),
          doacaoService.buscarDoacoesRecebidas(uid).catch(() => []),
        ]);

        if (!mounted) return;

        const fullProfile = {
          ...profileData,
          produtosAnunciados,
          doacoesFeitas,
          doacoesRecebidas,
        };

        setUsuario(fullProfile);
        updateUser(profileData);
        setFormData({
          nome: profileData.nome || "",
          email: profileData.email || "",
          telefone: profileData.telefone || "",
          cidade: profileData.cidade || "",
          bairro: profileData.bairro || "",
          avatarUrl: profileData.avatarUrl || "",
        });
      } catch (err) {
        console.error("Falha ao buscar dados do usuário:", err);
        if (!mounted) return;
        if (err.response && err.response.status === 401) {
          logout();
          navigate("/login");
          return;
        }
        setError("Não foi possível carregar suas informações. Tente novamente mais tarde.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    if (user) {
      fetchUserProfile();
    } else {
      setLoading(false);
    }

    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setSaveMessage("");
    setFormData({
      nome: usuario?.nome || "",
      email: usuario?.email || "",
      telefone: usuario?.telefone || "",
      cidade: usuario?.cidade || "",
      bairro: usuario?.bairro || "",
      avatarUrl: usuario?.avatarUrl || "",
    });
  };

  const handleSave = async () => {
    if (!usuario?.id_usuario) return;
    setSaving(true);
    setSaveMessage("");
    try {
      const updated = await usuarioService.editarDadosUsuario(usuario.id_usuario, formData);
      setUsuario((prev) => ({ ...prev, ...updated }));
      updateUser(updated);
      setIsEditing(false);
      setSaveMessage("Perfil atualizado com sucesso.");
    } catch (err) {
      console.error("Erro ao salvar dados:", err);
      const msg = err?.response?.data?.error || "Não foi possível salvar os dados.";
      setSaveMessage(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-10 text-center text-slate-500">
          Carregando perfil...
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-10 text-center text-red-600">{error}</div>
      </>
    );
  }

  const displayName = usuario?.nome ?? "Usuário";
  const initials =
    displayName
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "US";

  return (
    <>
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-10">
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex flex-col md:flex-row gap-6 items-center md:items-start">
            <div className="flex items-center gap-4">
              <div className="w-24 h-24 rounded-full overflow-hidden bg-rose-100 border border-slate-200 flex items-center justify-center text-xl font-semibold text-rose-700">
                {usuario?.avatarUrl ? (
                  <img
                    src={usuario.avatarUrl}
                    alt="Avatar do usuário"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{initials}</span>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <div className="text-lg font-semibold text-slate-800">{displayName}</div>
                <div className="text-sm text-slate-500">{usuario?.email ?? ""}</div>
                <div className="text-xs text-slate-400">
                  Membro desde{" "}
                  {usuario?.createdAt ? new Date(usuario.createdAt).toLocaleDateString("pt-BR") : "—"}
                </div>
              </div>
            </div>

            <div className="md:ml-auto flex gap-2">
              {!isEditing ? (
                <Button variant="outline" onClick={() => setIsEditing(true)}>
                  Editar Perfil
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button onClick={handleSave} disabled={saving}>
                    {saving ? "Salvando..." : "Salvar"}
                  </Button>
                  <Button variant="outline" onClick={handleCancelEdit} disabled={saving}>
                    Cancelar
                  </Button>
                </div>
              )}
            </div>
          </div>

          {saveMessage && (
            <div className="mt-4 text-sm px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-700">
              {saveMessage}
            </div>
          )}

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="col-span-1">
              <h3 className="text-lg font-semibold text-slate-700 mb-3">Informações Pessoais</h3>

              {!isEditing ? (
                <div className="space-y-3 text-sm text-slate-600">
                  <div>
                    <span className="font-medium text-slate-700">Nome: </span>
                    {formData.nome || "Não informado"}
                  </div>
                  <div>
                    <span className="font-medium text-slate-700">Email: </span>
                    {formData.email || "Não informado"}
                  </div>
                  <div>
                    <span className="font-medium text-slate-700">Telefone: </span>
                    {formData.telefone || "Não informado"}
                  </div>
                  <div>
                    <span className="font-medium text-slate-700">Cidade: </span>
                    {formData.cidade || "Não informado"}
                  </div>
                  <div>
                    <span className="font-medium text-slate-700">Bairro: </span>
                    {formData.bairro || "Não informado"}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <Input label="Nome" name="nome" value={formData.nome} onChange={handleInputChange} fullWidth />
                  <Input label="Email" name="email" type="email" value={formData.email} onChange={handleInputChange} fullWidth />
                  <Input label="Telefone" name="telefone" value={formData.telefone} onChange={handleInputChange} fullWidth />
                  <Input label="Cidade" name="cidade" value={formData.cidade} onChange={handleInputChange} fullWidth />
                  <Input label="Bairro" name="bairro" value={formData.bairro} onChange={handleInputChange} fullWidth />
                  <Input label="URL do Avatar" name="avatarUrl" value={formData.avatarUrl} onChange={handleInputChange} fullWidth />
                </div>
              )}
            </section>

            <section className="col-span-1">
              <h3 className="text-lg font-semibold text-slate-700 mb-3">Estatísticas</h3>
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-rose-50 rounded-lg p-3 text-center">
                  <div className="text-xl font-semibold text-slate-800">
                    {usuario?.produtosAnunciados?.length || 0}
                  </div>
                  <div className="text-xs text-slate-500">Itens Anunciados</div>
                </div>
                <div className="bg-amber-50 rounded-lg p-3 text-center">
                  <div className="text-xl font-semibold text-slate-800">
                    {usuario?.doacoesFeitas?.length || 0}
                  </div>
                  <div className="text-xs text-slate-500">Doações Feitas</div>
                </div>
                <div className="bg-indigo-50 rounded-lg p-3 text-center">
                  <div className="text-xl font-semibold text-slate-800">
                    {usuario?.doacoesRecebidas?.length || 0}
                  </div>
                  <div className="text-xs text-slate-500">Solicitações</div>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="text-lg font-semibold text-slate-700 mb-3">Configurações</h3>
                <div className="flex flex-col gap-3">
                  <Link to="/ChangePassword">
                    <Button variant="outline" fullWidth>
                      Alterar Senha
                    </Button>
                  </Link>
                  <Button onClick={handleLogout} fullWidth>
                    Sair da Conta
                  </Button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}