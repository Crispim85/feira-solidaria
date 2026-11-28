const categoriaModel = require('../models/categoriaModels');
const { AppError, parsePositiveInt } = require('../utils/errors');

const listarCategorias = async () => {
  return categoriaModel.getAllCategorias();
};

const buscarCategoriaPorId = async (rawId) => {
  const id = parsePositiveInt(rawId, 'ID da categoria');
  const categoria = await categoriaModel.getCategoriaById(id);
  if (!categoria) {
    throw new AppError(404, 'Categoria não encontrada');
  }
  return categoria;
};

const criarCategoria = async (rawNome) => {
  const nome = typeof rawNome === 'string' ? rawNome.trim() : '';
  if (nome.length < 2) {
    throw new AppError(400, 'Nome da categoria é obrigatório (mínimo 2 caracteres)');
  }
  return categoriaModel.addCategoria(nome);
};

const atualizarCategoria = async (rawId, rawNome) => {
  const id = parsePositiveInt(rawId, 'ID da categoria');
  const nome = typeof rawNome === 'string' ? rawNome.trim() : '';
  if (nome.length < 2) {
    throw new AppError(400, 'Nome da categoria é obrigatório (mínimo 2 caracteres)');
  }
  return categoriaModel.updateCategoria(id, nome);
};

const deletarCategoria = async (rawId) => {
  const id = parsePositiveInt(rawId, 'ID da categoria');
  return categoriaModel.deleteCategoria(id);
};

module.exports = {
  listarCategorias,
  buscarCategoriaPorId,
  criarCategoria,
  atualizarCategoria,
  deletarCategoria,
};
