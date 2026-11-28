export function createItem(data = {}) {
  return {
    id: data.id ?? null,
    title: data.title ?? '',
    description: data.description ?? '',
    price: typeof data.price !== 'undefined' ? Number(data.price) : 0,
    category: data.category ?? '',
    imageUrl: data.imageUrl ?? '',
    createdAt: data.createdAt ?? new Date().toISOString(),
    ...data
  };
}

export function validateItem(data = {}) {
  const errors = {};
  if (!data.title || String(data.title).trim().length < 2) {
    errors.title = 'Título obrigatório (mínimo 2 caracteres).';
  }
  if (typeof data.price === 'undefined' || Number.isNaN(Number(data.price))) {
    errors.price = 'Preço inválido.';
  } else if (Number(data.price) < 0) {
    errors.price = 'Preço não pode ser negativo.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function normalizeApiItem(apiData = {}) {
  return createItem({
    id: apiData.id_produto ?? apiData.id ?? null,
    title: apiData.nome ?? apiData.title,
    description: apiData.descricao ?? apiData.description,
    price: apiData.preco ?? apiData.price,
    category: apiData.categoria ?? apiData.category,
    imageUrl: apiData.imagem ?? apiData.imageUrl,
    createdAt: apiData.criadoEm ?? apiData.createdAt
  });
}