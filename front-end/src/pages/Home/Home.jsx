import { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Header from "../../components/Header/Header";
import Button from "../../components/Button/Button";
import Modal from "../../components/Modal/Modal";
import ItemList from "../../components/ItemList/ItemList";
import Input from "../../components/Input/Input";
import { useAuth } from "../../contexts/AuthContext";
import produtoService from "../../services/produtoService";
import doacaoService from "../../services/doacaoService";
import mensagemService from "../../services/mensagemService";

const INITIAL_FORM_DATA = {
  title: "",
  description: "",
  categoryId: undefined,
  condition: "",
  city: "",
  neighborhood: "",
  address: "",
  imageUrl: "",
  quantity: 1,
};

function mapProdutoToItem(p) {
  return {
    id: p.id_produto ?? String(p.id_produto),
    title: p.titulo ?? "",
    description: p.descricao ?? "",
    condition: p.condicao ?? "",
    location: [p.cidade, p.bairro].filter(Boolean).join(", ") || p.endereco || "",
    imageUrl: p.imagemUrl ?? "",
    seller: {
      id: p.doador?.id_usuario ?? p.doadorId ?? null,
      name: p.doador?.nome ?? p.doador?.name ?? "—",
      avatarUrl: p.doador?.avatarUrl ?? null,
    },
    createdAt: p.createdAt ? new Date(p.createdAt).toLocaleDateString("pt-BR") : "",
    status: p.status ?? null,
    quantidade: p.quantidade ?? 1,
    categoriaId: p.categoriaId ?? null,
    __raw: p,
  };
}

function mapFormToProdutoPayload(form) {
  return {
    titulo: form.title,
    descricao: form.description,
    condicao: form.condition || null,
    imagemUrl: form.imageUrl || null,
    quantidade: form.quantity ? Number(form.quantity) : 1,
    cidade: form.city || undefined,
    bairro: form.neighborhood || undefined,
    endereco: form.address || undefined,
    categoriaId: form.categoryId ? Number(form.categoryId) : undefined,
  };
}

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const params = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const qRaw = params.get("q") ?? "";
  const q = qRaw.trim();

  const [items, setItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);

  const [favorites, setFavorites] = useState(() => {
    try {
      const raw = window.localStorage.getItem("feira:favorites");
      return raw ? new Set(JSON.parse(raw)) : new Set();
    } catch {
      return new Set();
    }
  });

  const [messageTarget, setMessageTarget] = useState(null);
  const [messageText, setMessageText] = useState("");
  const [messageFeedback, setMessageFeedback] = useState({ type: "", text: "" });
  const [sending, setSending] = useState(false);

  const [searchResults, setSearchResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  useEffect(() => {
    let mounted = true;
    async function carregar() {
      setLoadingItems(true);
      setLoadError("");
      try {
        const produtos = await produtoService.buscarProdutos();
        if (!mounted) return;
        const mapped = Array.isArray(produtos) ? produtos.map(mapProdutoToItem) : [];
        setItems(mapped);
      } catch (err) {
        console.error("Erro ao carregar produtos:", err);
        if (mounted) setLoadError("Não foi possível carregar os itens no momento.");
      } finally {
        if (mounted) setLoadingItems(false);
      }
    }
    carregar();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem("feira:favorites", JSON.stringify(Array.from(favorites)));
    } catch (e) {
      console.warn("Erro ao salvar favoritos", e);
    }
  }, [favorites]);

  useEffect(() => {
    if (!q) {
      setSearchResults(null);
      setSearchError("");
      setSearching(false);
      return;
    }

    let cancelled = false;
    const doSearch = async () => {
      setSearching(true);
      setSearchError("");
      try {
        const produtos = await produtoService.buscarProdutos({ q });
        if (cancelled) return;
        setSearchResults(Array.isArray(produtos) ? produtos.map(mapProdutoToItem) : []);
      } catch (err) {
        if (cancelled) return;
        console.warn("Busca remota falhou — usando filtro local.", err);
        const qLower = q.toLowerCase();
        const filtered = items.filter((it) => {
          const hay = `${it.title ?? ""} ${it.description ?? ""} ${it.location ?? ""}`.toLowerCase();
          return hay.includes(qLower);
        });
        setSearchResults(filtered);
      } finally {
        if (!cancelled) setSearching(false);
      }
    };

    doSearch();
    return () => {
      cancelled = true;
    };
  }, [q, items]);

  const shown = searchResults !== null ? searchResults : items;

  const handlePublish = async () => {
    if (!user) {
      navigate("/login");
      return false;
    }

    const payload = mapFormToProdutoPayload(formData);
    const novo = await produtoService.adicionarProduto(payload);
    const item = mapProdutoToItem(novo);
    setItems((prev) => [item, ...prev]);
    setFormData(INITIAL_FORM_DATA);
    return true;
  };

  const handleFavorite = (id) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleMessage = (id) => {
    if (!user) {
      navigate("/login");
      return;
    }
    const item = items.find((it) => it.id === id) || (searchResults || []).find((it) => it.id === id);
    if (!item) return;
    setMessageTarget(item);
    setMessageText("");
    setMessageFeedback({ type: "", text: "" });
  };

  const sendMessage = async () => {
    if (!messageTarget || !user) return;
    const text = messageText.trim();
    if (!text) return;

    if (messageTarget.seller?.id === user.id_usuario) {
      setMessageFeedback({
        type: "error",
        text: "Você não pode enviar solicitação para o seu próprio item.",
      });
      return;
    }

    setSending(true);
    setMessageFeedback({ type: "", text: "" });
    try {
      let doacaoId;
      try {
        const doacao = await doacaoService.createDoacao({
          produtoId: Number(messageTarget.id),
          quantidade: 1,
          observacao: text,
        });
        doacaoId = doacao.id_doacao;
      } catch (err) {
        if (err?.response?.status === 409) {
          const existentes = await doacaoService.getAllDoacoes({
            produtoId: Number(messageTarget.id),
            receptorId: user.id_usuario,
            status: "PENDENTE",
          });
          if (Array.isArray(existentes) && existentes.length > 0) {
            doacaoId = existentes[0].id_doacao;
          } else {
            throw err;
          }
        } else {
          throw err;
        }
      }

      await mensagemService.enviarMensagem(doacaoId, text);
      setMessageText("");
      setMessageFeedback({ type: "success", text: "Mensagem enviada com sucesso!" });
      setTimeout(() => {
        setMessageTarget(null);
        setMessageFeedback({ type: "", text: "" });
      }, 900);
    } catch (err) {
      const msg = err?.response?.data?.error || "Não foi possível enviar a mensagem.";
      setMessageFeedback({ type: "error", text: msg });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 via-white to-amber-50">
      <Header />
      <section className="w-full">
        <div className="relative w-full overflow-hidden">
          <img
            src="/banner-3200.jpeg"
            alt="Bem-vindo ao Feira Solidária. Descubra, compartilhe e conecte-se com a comunidade."
            loading="lazy"
            className="w-full object-contain"
          />
        </div>
      </section>

      <main className="max-w-5xl mx-auto px-4 py-10">
        <div className="relative mb-6">
          <div className="mt-6 flex justify-center gap-2">
            {user ? (
              <Button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 px-6 py-3 rounded-xl shadow-md"
                variant="solid"
              >
                <span>Publicar novo item</span>
                <span className="material-icons">add</span>
              </Button>
            ) : (
              <div className="text-sm text-slate-600">Faça login para publicar itens.</div>
            )}
          </div>
        </div>

        {isModalOpen && (
          <Modal
            formData={formData}
            setFormData={setFormData}
            onCancel={() => setIsModalOpen(false)}
            onPublish={handlePublish}
          />
        )}

        {q && (
          <div className="mb-4 text-center">
            <p className="text-slate-600">
              Resultados para: <span className="font-medium">"{qRaw}"</span>
            </p>
            {searching && <p className="text-sm text-slate-500">Buscando...</p>}
            {searchError && <p className="text-sm text-red-600">{searchError}</p>}
          </div>
        )}

        <section className="mt-4">
          {loadingItems ? (
            <p className="text-center text-slate-500">Carregando itens...</p>
          ) : loadError ? (
            <p className="text-center text-red-600">{loadError}</p>
          ) : shown.length === 0 ? (
            <p className="text-center text-gray-500 italic">Nenhum item encontrado.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {shown.map((item) => (
                <ItemList
                  key={item.id}
                  item={item}
                  onFavorite={handleFavorite}
                  onMessage={handleMessage}
                  isFavorited={favorites.has(item.id)}
                />
              ))}
            </div>
          )}
        </section>

        {messageTarget && (
          <aside className="fixed right-4 bottom-4 w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-100 p-4 z-50">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-sm font-medium">
                {messageTarget.seller?.name
                  ? messageTarget.seller.name
                      .split(" ")
                      .filter(Boolean)
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()
                  : "US"}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-slate-800">{messageTarget.seller?.name ?? "Doador"}</div>
                    <div className="text-xs text-slate-500">{messageTarget.title}</div>
                  </div>
                  <button onClick={() => setMessageTarget(null)} className="text-slate-400">
                    ✕
                  </button>
                </div>

                <div className="mt-3">
                  <Input
                    textarea
                    fullWidth
                    name="message"
                    label="Mensagem"
                    placeholder="Escreva uma mensagem curta sobre o interesse no item..."
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                  />
                </div>

                {messageFeedback.text && (
                  <div
                    className={`mt-2 text-xs p-2 rounded-lg border ${
                      messageFeedback.type === "error"
                        ? "bg-red-50 border-red-200 text-red-600"
                        : "bg-green-50 border-green-200 text-green-700"
                    }`}
                  >
                    {messageFeedback.text}
                  </div>
                )}

                <div className="mt-3 flex gap-2">
                  <Button onClick={sendMessage} disabled={sending || !messageText.trim()} className="flex-1">
                    {sending ? "Enviando..." : "Enviar"}
                  </Button>
                  <Button variant="outline" onClick={() => setMessageTarget(null)} className="flex-1">
                    Cancelar
                  </Button>
                </div>
              </div>
            </div>
          </aside>
        )}
      </main>
    </div>
  );
}
