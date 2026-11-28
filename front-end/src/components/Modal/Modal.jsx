import React, { useEffect, useState } from "react";
import "./Modal.css";
import Input from "../Input/Input";
import Button from "../Button/Button";
import categoriaService from "../../services/categoriaService";

export default function Modal({ formData, setFormData, onCancel, onPublish }) {
  const [closing, setClosing] = useState(false);
  const [categories, setCategories] = useState([]);
  const [catsLoading, setCatsLoading] = useState(true);
  const [catsError, setCatsError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const ANIM_MS = 220;

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    setCatsLoading(true);
    setCatsError("");
    categoriaService
      .listarCategorias()
      .then((data) => {
        if (!mounted) return;
        setCategories(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error("Falha ao carregar categorias:", err);
        if (mounted) setCatsError("Não foi possível carregar categorias");
      })
      .finally(() => {
        if (mounted) setCatsLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const finishAndCall = (cb) => {
    setClosing(true);
    setTimeout(() => {
      if (typeof cb === "function") cb();
    }, ANIM_MS);
  };

  const handlePublish = async () => {
    setSubmitError("");
    if (!formData.title || formData.title.trim().length < 2) {
      setSubmitError("Informe um título com pelo menos 2 caracteres.");
      return;
    }
    if (!formData.description || formData.description.trim().length < 2) {
      setSubmitError("Informe uma descrição para o item.");
      return;
    }
    if (!formData.categoryId) {
      setSubmitError("Selecione uma categoria.");
      return;
    }

    setSubmitting(true);
    try {
      const ok = await onPublish();
      if (ok) {
        finishAndCall(onCancel);
      }
    } catch (err) {
      setSubmitError(err?.response?.data?.error || err?.message || "Falha ao publicar item.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => finishAndCall(onCancel);

  const setField = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div
      className={`modal-overlay ${closing ? "overlay-leave" : "overlay-enter"}`}
      role="dialog"
      aria-modal="true"
    >
      <div className={`modal-content ${closing ? "modal-leave" : "modal-enter"}`}>
        <h2 className="modal-title">Publicar novo item</h2>

        <div className="modal-fields space-y-3">
          <Input
            label="Título"
            name="title"
            placeholder="Digite o título do item"
            value={formData.title}
            onChange={(e) => setField("title", e.target.value)}
            fullWidth
          />
          <Input
            label="Descrição"
            name="description"
            placeholder="Descreva brevemente o item"
            value={formData.description}
            onChange={(e) => setField("description", e.target.value)}
            fullWidth
            textarea
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Condição"
              name="condition"
              placeholder="Ex: novo, pouco uso"
              value={formData.condition || ""}
              onChange={(e) => setField("condition", e.target.value)}
              fullWidth
            />
            <Input
              label="Quantidade"
              name="quantity"
              type="number"
              min="1"
              placeholder="1"
              value={formData.quantity ?? 1}
              onChange={(e) => setField("quantity", e.target.value ? Number(e.target.value) : "")}
              fullWidth
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Cidade"
              name="city"
              placeholder="Cidade"
              value={formData.city || ""}
              onChange={(e) => setField("city", e.target.value)}
              fullWidth
            />
            <Input
              label="Bairro"
              name="neighborhood"
              placeholder="Bairro"
              value={formData.neighborhood || ""}
              onChange={(e) => setField("neighborhood", e.target.value)}
              fullWidth
            />
            <Input
              label="Endereço (opcional)"
              name="address"
              placeholder="Rua, nº"
              value={formData.address || ""}
              onChange={(e) => setField("address", e.target.value)}
              fullWidth
            />
          </div>

          <Input
            label="URL da Imagem"
            name="imageUrl"
            placeholder="Cole a URL da imagem"
            value={formData.imageUrl || ""}
            onChange={(e) => setField("imageUrl", e.target.value)}
            fullWidth
          />

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Categoria</label>
            {catsLoading ? (
              <div className="text-sm text-slate-500">Carregando categorias...</div>
            ) : catsError ? (
              <div className="text-sm text-red-600">{catsError}</div>
            ) : (
              <select
                value={formData.categoryId ?? ""}
                onChange={(e) =>
                  setField("categoryId", e.target.value ? Number(e.target.value) : undefined)
                }
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              >
                <option value="">Selecione uma categoria</option>
                {categories.map((c) => {
                  const id = c.id_categoria ?? c.id;
                  return (
                    <option key={id} value={id}>
                      {c.nome ?? c.name ?? String(id)}
                    </option>
                  );
                })}
              </select>
            )}
          </div>

          {submitError && (
            <div className="text-red-600 text-sm bg-red-50 border border-red-200 p-2 rounded-lg">
              {submitError}
            </div>
          )}
        </div>

        <div className="modal-actions mt-4 flex gap-3">
          <Button onClick={handlePublish} disabled={submitting} className="flex-1">
            {submitting ? "Publicando..." : "Publicar"}
          </Button>
          <Button variant="outline" onClick={handleCancel} disabled={submitting} className="flex-1">
            Cancelar
          </Button>
        </div>
      </div>
    </div>
  );
}
