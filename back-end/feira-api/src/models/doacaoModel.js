const prisma = require('../prisma');

const DOACAO_INCLUDE = {
  produto: {
    select: {
      id_produto: true,
      titulo: true,
      status: true,
      quantidade: true,
      imagemUrl: true,
      doadorId: true,
    },
  },
  doador: {
    select: {
      id_usuario: true,
      nome: true,
      avatarUrl: true,
      cidade: true,
      bairro: true,
    },
  },
  receptor: {
    select: {
      id_usuario: true,
      nome: true,
      avatarUrl: true,
      cidade: true,
      bairro: true,
    },
  },
  mensagens: {
    orderBy: { enviadoEm: 'asc' },
    include: {
      autor: {
        select: {
          id_usuario: true,
          nome: true,
          avatarUrl: true,
        },
      },
    },
  },
};

const getAllDoacoes = async (where = {}) => {
  return prisma.doacao.findMany({
    where,
    include: DOACAO_INCLUDE,
    orderBy: { criadaEm: 'desc' },
  });
};

const getDoacaoById = async (id_doacao) => {
  return prisma.doacao.findUnique({
    where: { id_doacao: Number(id_doacao) },
    include: DOACAO_INCLUDE,
  });
};

const createDoacao = async (data, client = prisma) => {
  return client.doacao.create({
    data,
    include: DOACAO_INCLUDE,
  });
};

const updateDoacao = async (id_doacao, data, client = prisma) => {
  return client.doacao.update({
    where: { id_doacao: Number(id_doacao) },
    data,
    include: DOACAO_INCLUDE,
  });
};

const deleteDoacao = async (id_doacao) => {
  return prisma.doacao.delete({
    where: { id_doacao: Number(id_doacao) },
  });
};

module.exports = {
  DOACAO_INCLUDE,
  getAllDoacoes,
  getDoacaoById,
  createDoacao,
  updateDoacao,
  deleteDoacao,
};
