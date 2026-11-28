const prisma = require('../prisma');

const PRODUTO_INCLUDE = {
  doador: {
    select: {
      id_usuario: true,
      nome: true,
      avatarUrl: true,
      cidade: true,
      bairro: true,
    },
  },
  categoria: {
    select: {
      id_categoria: true,
      nome: true,
    },
  },
};

const getAllProdutos = async (where = {}) => {
  return prisma.produto.findMany({
    where,
    include: PRODUTO_INCLUDE,
    orderBy: { createdAt: 'desc' },
  });
};

const getProdutoById = async (id) => {
  return prisma.produto.findUnique({
    where: { id_produto: Number(id) },
    include: PRODUTO_INCLUDE,
  });
};

const createProduto = async (data) => {
  return prisma.produto.create({
    data,
    include: PRODUTO_INCLUDE,
  });
};

const updateProduto = async (id, data) => {
  return prisma.produto.update({
    where: { id_produto: Number(id) },
    data,
    include: PRODUTO_INCLUDE,
  });
};

const deleteProduto = async (id) => {
  return prisma.produto.delete({
    where: { id_produto: Number(id) },
  });
};

module.exports = {
  getAllProdutos,
  getProdutoById,
  createProduto,
  updateProduto,
  deleteProduto,
};
