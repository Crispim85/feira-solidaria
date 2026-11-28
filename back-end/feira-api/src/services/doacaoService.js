const prisma = require('../prisma');
const doacaoModel = require('../models/doacaoModel');
const { AppError, parsePositiveInt } = require('../utils/errors');

const STATUS_DOACAO_VALIDOS = new Set(['PENDENTE', 'CONCLUIDA', 'CANCELADA']);

function normalizeOptionalText(value) {
  if (value === undefined) return undefined;
  if (value === null) return null;
  const trimmed = String(value).trim();
  return trimmed.length > 0 ? trimmed : null;
}

function assertParticipant(doacao, userId) {
  const uid = Number(userId);
  if (doacao.doadorId !== uid && doacao.receptorId !== uid) {
    throw new AppError(403, 'Você não tem permissão para acessar esta doação');
  }
}

const listarDoacoes = async (query = {}, userId) => {
  const uid = parsePositiveInt(userId, 'Usuário autenticado');
  const andConditions = [{ OR: [{ doadorId: uid }, { receptorId: uid }] }];

  if (query.doadorId !== undefined && query.doadorId !== '') {
    andConditions.push({ doadorId: parsePositiveInt(query.doadorId, 'doadorId') });
  }
  if (query.receptorId !== undefined && query.receptorId !== '') {
    andConditions.push({ receptorId: parsePositiveInt(query.receptorId, 'receptorId') });
  }
  if (query.produtoId !== undefined && query.produtoId !== '') {
    andConditions.push({ produtoId: parsePositiveInt(query.produtoId, 'produtoId') });
  }
  if (query.status) {
    const status = String(query.status).toUpperCase();
    if (!STATUS_DOACAO_VALIDOS.has(status)) {
      throw new AppError(400, 'Status de doação inválido');
    }
    andConditions.push({ status });
  }

  return doacaoModel.getAllDoacoes({ AND: andConditions });
};

const buscarDoacaoPorId = async (rawId, userId) => {
  const id = parsePositiveInt(rawId, 'ID da doação');
  const doacao = await doacaoModel.getDoacaoById(id);
  if (!doacao) {
    throw new AppError(404, 'Doação não encontrada');
  }
  assertParticipant(doacao, userId);
  return doacao;
};

const criarDoacao = async (body = {}, userId) => {
  const uid = parsePositiveInt(userId, 'Usuário autenticado');
  const produtoId = parsePositiveInt(body.produtoId, 'produtoId');
  const quantidade =
    body.quantidade === undefined || body.quantidade === null || body.quantidade === ''
      ? 1
      : parsePositiveInt(body.quantidade, 'Quantidade');

  return prisma.$transaction(async (tx) => {
    const produto = await tx.produto.findUnique({
      where: { id_produto: produtoId },
    });

    if (!produto) {
      throw new AppError(404, 'Produto não encontrado');
    }

    if (produto.status !== 'DISPONIVEL' || produto.quantidade <= 0) {
      throw new AppError(400, 'Este produto não está disponível para doação');
    }

    if (quantidade > produto.quantidade) {
      throw new AppError(400, `Quantidade solicitada excede o disponível (${produto.quantidade})`);
    }

    const doadorId = produto.doadorId;
    let receptorId = uid;

    if (uid === doadorId) {
      if (!body.receptorId) {
        throw new AppError(400, 'Você não pode solicitar o seu próprio produto');
      }
      receptorId = parsePositiveInt(body.receptorId, 'receptorId');
      if (receptorId === doadorId) {
        throw new AppError(400, 'Doador e receptor não podem ser o mesmo usuário');
      }
      const receptor = await tx.usuario.findUnique({
        where: { id_usuario: receptorId },
        select: { id_usuario: true },
      });
      if (!receptor) {
        throw new AppError(404, 'Receptor informado não foi encontrado');
      }
    }

    const pendenteExistente = await tx.doacao.findFirst({
      where: {
        produtoId,
        receptorId,
        status: 'PENDENTE',
      },
    });

    if (pendenteExistente) {
      throw new AppError(409, 'Já existe uma solicitação pendente para este produto');
    }

    return doacaoModel.createDoacao(
      {
        produtoId,
        doadorId,
        receptorId,
        quantidade,
        observacao: normalizeOptionalText(body.observacao),
      },
      tx
    );
  });
};

const atualizarDoacao = async (rawId, body = {}, userId) => {
  const id = parsePositiveInt(rawId, 'ID da doação');
  const uid = parsePositiveInt(userId, 'Usuário autenticado');

  return prisma.$transaction(async (tx) => {
    const existing = await tx.doacao.findUnique({
      where: { id_doacao: id },
      include: { produto: true },
    });

    if (!existing) {
      throw new AppError(404, 'Doação não encontrada');
    }
    assertParticipant(existing, uid);

    const data = {};

    if (body.observacao !== undefined) {
      data.observacao = normalizeOptionalText(body.observacao);
    }

    let nextQuantidade = existing.quantidade;
    if (body.quantidade !== undefined) {
      if (existing.status !== 'PENDENTE') {
        throw new AppError(400, 'Não é possível alterar a quantidade de uma doação finalizada');
      }
      nextQuantidade = parsePositiveInt(body.quantidade, 'Quantidade');
      if (nextQuantidade > existing.produto.quantidade) {
        throw new AppError(400, 'Quantidade excede o disponível no produto');
      }
      data.quantidade = nextQuantidade;
    }

    if (body.status !== undefined) {
      const nextStatus = String(body.status).toUpperCase();
      if (!STATUS_DOACAO_VALIDOS.has(nextStatus)) {
        throw new AppError(400, 'Status de doação inválido');
      }

      if (existing.status === 'CONCLUIDA' && nextStatus !== 'CONCLUIDA') {
        throw new AppError(400, 'Não é possível alterar o status de uma doação já concluída');
      }
      if (existing.status === 'CANCELADA' && nextStatus !== 'CANCELADA') {
        throw new AppError(400, 'Não é possível reabrir uma doação cancelada');
      }

      if (nextStatus === 'CONCLUIDA' && existing.status !== 'CONCLUIDA') {
        if (existing.doadorId !== uid) {
          throw new AppError(403, 'Apenas o doador pode concluir a doação');
        }
        if (existing.produto.quantidade < nextQuantidade) {
          throw new AppError(409, 'Quantidade insuficiente no produto para concluir a doação');
        }

        const novaQuantidadeProduto = existing.produto.quantidade - nextQuantidade;
        await tx.produto.update({
          where: { id_produto: existing.produtoId },
          data: {
            quantidade: novaQuantidadeProduto,
            status: novaQuantidadeProduto === 0 ? 'INDISPONIVEL' : existing.produto.status,
          },
        });

        data.concluidaEm = new Date();
      }

      data.status = nextStatus;
    }

    if (Object.keys(data).length === 0) {
      throw new AppError(400, 'Nenhum campo válido informado para atualização');
    }

    return doacaoModel.updateDoacao(id, data, tx);
  });
};

const deletarDoacao = async (rawId, userId) => {
  const id = parsePositiveInt(rawId, 'ID da doação');
  const existing = await doacaoModel.getDoacaoById(id);
  if (!existing) {
    throw new AppError(404, 'Doação não encontrada');
  }
  assertParticipant(existing, userId);

  if (existing.status === 'CONCLUIDA') {
    throw new AppError(409, 'Não é possível excluir uma doação já concluída');
  }

  return doacaoModel.deleteDoacao(id);
};

module.exports = {
  listarDoacoes,
  buscarDoacaoPorId,
  criarDoacao,
  atualizarDoacao,
  deletarDoacao,
};
