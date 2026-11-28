import React from "react";
import Button from "../Button/Button";

export default function ItemList({ item, onFavorite, onMessage, isFavorited = false }) {
  if (!item) return null;

  const {
    id,
    title,
    description,
    condition,
    location,
    imageUrl,
    seller = {},
    createdAt,
  } = item;

  const sellerInitials = seller.name
    ? seller.name
        .split(" ")
        .filter(Boolean)
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "US";

  return (
    <article className="bg-white rounded-2xl shadow-sm border border-slate-100 hover:shadow-lg transition p-3 flex flex-col">
      <div className="block rounded-lg overflow-hidden aspect-[4/3] bg-slate-100">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
            Sem imagem
          </div>
        )}
      </div>

      <div className="mt-3 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-800 truncate">{title}</h3>
            {description && (
              <p className="mt-1 text-xs text-slate-500 line-clamp-3">{description}</p>
            )}
          </div>

          {condition && (
            <div className="text-rose-600 font-medium text-xs whitespace-nowrap">{condition}</div>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 shrink-0 rounded-full bg-slate-100 flex items-center justify-center text-xs font-medium text-slate-700 overflow-hidden">
              {seller.avatarUrl ? (
                <img src={seller.avatarUrl} alt={seller.name} className="w-8 h-8 rounded-full object-cover" />
              ) : (
                <span>{sellerInitials}</span>
              )}
            </div>

            <div className="text-xs min-w-0">
              <div className="font-medium text-slate-700 truncate">{seller.name ?? "—"}</div>
              <div className="text-slate-500 truncate">{location || "Localização não informada"}</div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              variant={isFavorited ? "solid" : "outline"}
              className="px-2.5 py-1 text-xs"
              onClick={() => onFavorite?.(id)}
            >
              {isFavorited ? "Favoritado" : "Favoritar"}
            </Button>
            <Button className="px-2.5 py-1 text-xs" onClick={() => onMessage?.(id)}>
              Mensagem
            </Button>
          </div>
        </div>

        <div className="mt-3 text-xs text-slate-400">
          {createdAt ? `Publicado em ${createdAt}` : ""}
        </div>
      </div>
    </article>
  );
}
