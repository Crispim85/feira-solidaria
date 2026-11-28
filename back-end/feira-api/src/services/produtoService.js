const produtoModel = require('../models/produtoModels');
const categoriaModel = require('../models/categoriaModels');
const { AppError, parsePositiveInt } = require('../utils/errors');

const STATUS_VALIDOS = new Set(['DISPONIVEL', 'RESERVADO', 'INDISPONIVEL']);

function normalizeOptionalText(value) {
  if (value === undefined) return undefined;
  if (value === null) return null;
  const trimmed = String(value).trim();
  return trimmed.length > 0 ? trimmed : null;
}

const listarProdutos = async (query = {}) => {
  const where = {};

  if (query.status) {
    const status = String(query.status).toUpperCase();
    if (!STATUS_VALIDOS.has(status)) {
      throw new AppError(400, 'Status de produto inválido');
    }
    where.status = status;
  }

  if (query.categoriaId !== undefined && query.categoriaId !== '') {
    where.categoriaId = parsePositiveInt(query.categoriaId, 'categoriaId');
  }

  if (query.doadorId !== undefined && query.doadorId !== '') {
    where.doadorId = parsePositiveInt(query.doadorId, 'doadorId');
  }

  if (query.cidade && String(query.cidade).trim()) {
    where.cidade = { contains: String(query.cidade).trim(), mode: 'insensitive' };
  }

  if (query.q && String(query.q).trim()) {
    const q = String(query.q).trim();
    where.OR = [
      { titulo: { contains: q, mode: 'insensitive' } },
      { descricao: { contains: q, mode: 'insensitive' } },
      { cidade: { contains: q, mode: 'insensitive' } },
      { bairro: { contains: q, mode: 'insensitive' } },
    ];
  }

  return produtoModel.getAllProdutos(where);
};

const buscarProdutoPorId = async (rawId) => {
  const id = parsePositiveInt(rawId, 'ID do produto');
  const produto = await produtoModel.getProdutoById(id);
  if (!produto) {
    throw new AppError(404, 'Produto não encontrado');
  }
  return produto;
};

const criarProduto = async (body = {}, userId) => {
  const doadorId = parsePositiveInt(userId, 'Usuário autenticado');
  const titulo = typeof (body.titulo ?? body.nome) === 'string' ? (body.titulo ?? body.nome).trim() : '';
  const descricao = typeof body.descricao === 'string' ? body.descricao.trim() : '';

  if (titulo.length < 2) {
    throw new AppError(400, 'Título do produto é obrigatório (mínimo 2 caracteres)');
  }
  if (descricao.length < 2) {
    throw new AppError(400, 'Descrição do produto é obrigatória (mínimo 2 caracteres)');
  }

  const categoriaId = parsePositiveInt(body.categoriaId, 'categoriaId');
  const categoria = await categoriaModel.getCategoriaById(categoriaId);
  if (!categoria) {
    throw new AppError(404, 'Categoria informada não foi encontrada');
  }

  const quantidade = body.quantidade === undefined || body.quantidade === null || body.quantidade === ''
    ? 1
    : parsePositiveInt(body.quantidade, 'Quantidade');

  const data = {
    titulo,
    descricao,
    condicao: normalizeOptionalText(body.condicao),
    imagemUrl: normalizeOptionalText(body.imagemUrl),
    quantidade,
    cidade: normalizeOptionalText(body.cidade),
    bairro: normalizeOptionalText(body.bairro),
    endereco: normalizeOptionalText(body.endereco),
    doadorId,
    categoriaId,
  };

  return produtoModel.createProduto(data);
};

const atualizarProduto = async (rawId, body = {}, userId) => {
  const id = parsePositiveInt(rawId, 'ID do produto');
  const existing = await produtoModel.getProdutoById(id);
  if (!existing) {
    throw new AppError(404, 'Produto não encontrado');
  }
  if (existing.doadorId !== Number(userId)) {
    throw new AppError(403, 'Você não tem permissão para editar este produto');
  }

  const data = {};

  if (body.titulo !== undefined || body.nome !== undefined) {
    const titulo = String(body.titulo ?? body.nome).trim();
    if (titulo.length < 2) {
      throw new AppError(400, 'Título do produto deve ter pelo menos 2 caracteres');
    }
    data.titulo = titulo;
  }

  if (body.descricao !== undefined) {
    const descricao = String(body.descricao).trim();
    if (descricao.length < 2) {
      throw new AppError(400, 'Descrição do produto deve ter pelo menos 2 caracteres');
    }
    data.descricao = descricao;
  }

  if (body.condicao !== undefined) data.condicao = normalizeOptionalText(body.condicao);
  if (body.imagemUrl !== undefined) data.imagemUrl = normalizeOptionalText(body.imagemUrl);
  if (body.cidade !== undefined) data.cidade = normalizeOptionalText(body.cidade);
  if (body.bairro !== undefined) data.bairro = normalizeOptionalText(body.bairro);
  if (body.endereco !== undefined) data.endereco = normalizeOptionalText(body.endereco);

  if (body.quantidade !== undefined) {
    data.quantidade = parsePositiveInt(body.quantidade, 'Quantidade');
  }

  if (body.status !== undefined) {
    const status = String(body.status).toUpperCase();
    if (!STATUS_VALIDOS.has(status)) {
      throw new AppError(400, 'Status de produto inválido');
    }
    data.status = status;
  }

  if (body.categoriaId !== undefined) {
    const categoriaId = parsePositiveInt(body.categoriaId, 'categoriaId');
    const categoria = await categoriaModel.getCategoriaById(categoriaId);
    if (!categoria) {
      throw new AppError(404, 'Categoria informada não foi encontrada');
    }
    data.categoriaId = categoriaId;
  }

  if (Object.keys(data).length === 0) {
    throw new AppError(400, 'Nenhum campo válido informado para atualização');
  }

  return produtoModel.updateProduto(id, data);
};

const deletarProduto = async (rawId, userId) => {
  const id = parsePositiveInt(rawId, 'ID do produto');
  const existing = await produtoModel.getProdutoById(id);
  if (!existing) {
    throw new AppError(404, 'Produto não encontrado');
  }
  if (existing.doadorId !== Number(userId)) {
    throw new AppError(403, 'Você não tem permissão para remover este produto');
  }

  try {
    return await produtoModel.deleteProduto(id);
  } catch (err) {
    if (err?.code === 'P2003') {
      throw new AppError(
        409,
        'Produto possui doações vinculadas e não pode ser excluído; altere o status para INDISPONIVEL'
      );
    }
    throw err;
  }
};

module.exports = {
  listarProdutos,
  buscarProdutoPorId,
  criarProduto,
  atualizarProduto,
  deletarProduto,
};
