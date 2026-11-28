const prisma = require('../prisma');

const MENSAGEM_INCLUDE = {
  autor: {
    select: {
      id_usuario: true,
      nome: true,
      avatarUrl: true,
    },
  },
};

const getAllMensagensByUser = async (userId) => {
  return prisma.mensagem.findMany({
    where: {
      doacao: {
        OR: [{ doadorId: Number(userId) }, { receptorId: Number(userId) }],
      },
    },
    include: MENSAGEM_INCLUDE,
    orderBy: { enviadoEm: 'asc' },
  });
};

const getMensagensByDoacao = async (doacaoId) => {
  return prisma.mensagem.findMany({
    where: { doacaoId: Number(doacaoId) },
    include: MENSAGEM_INCLUDE,
    orderBy: { enviadoEm: 'asc' },
  });
};

const addMensagem = async (autorId, doacaoId, conteudo) => {
  return prisma.mensagem.create({
    data: {
      autorId: Number(autorId),
      doacaoId: Number(doacaoId),
      conteudo,
    },
    include: MENSAGEM_INCLUDE,
  });
};

const getMensagemById = async (id_mensagem) => {
  return prisma.mensagem.findUnique({
    where: { id_mensagem: Number(id_mensagem) },
    include: {
      ...MENSAGEM_INCLUDE,
      doacao: {
        select: {
          id_doacao: true,
          doadorId: true,
          receptorId: true,
        },
      },
    },
  });
};

const deleteMensagem = async (id_mensagem) => {
  return prisma.mensagem.delete({
    where: { id_mensagem: Number(id_mensagem) },
  });
};

module.exports = {
  getAllMensagensByUser,
  getMensagensByDoacao,
  addMensagem,
  getMensagemById,
  deleteMensagem,
};
