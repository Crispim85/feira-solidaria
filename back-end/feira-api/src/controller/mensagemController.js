const {
  getAllMensagensByUser,
  getMensagensByDoacao,
  addMensagem,
  getMensagemById,
  deleteMensagem,
} = require('../models/mensagemModels');
const { getDoacaoById } = require('../models/doacaoModel');
const { AppError, parsePositiveInt } = require('../utils/errors');

function assertDoacaoParticipant(doacao, userId) {
  const uid = Number(userId);
  if (doacao.doadorId !== uid && doacao.receptorId !== uid) {
    throw new AppError(403, 'Você não tem permissão para acessar mensagens desta doação');
  }
}

const getAllMensagensHandler = async (req, res, next) => {
  try {
    const mensagens = await getAllMensagensByUser(req.userId);
    return res.status(200).json(mensagens);
  } catch (err) {
    return next(err);
  }
};

const getMensagensByDoacaoHandler = async (req, res, next) => {
  try {
    const doacaoId = parsePositiveInt(req.params.id_doacao, 'id_doacao');
    const doacao = await getDoacaoById(doacaoId);
    if (!doacao) {
      throw new AppError(404, 'Doação não encontrada');
    }
    assertDoacaoParticipant(doacao, req.userId);

    const mensagens = await getMensagensByDoacao(doacaoId);
    return res.status(200).json(mensagens);
  } catch (err) {
    return next(err);
  }
};

const addMensagemHandler = async (req, res, next) => {
  try {
    const doacaoId = parsePositiveInt(req.body?.doacaoId, 'doacaoId');
    const rawConteudo = req.body?.conteudo;
    const conteudo = typeof rawConteudo === 'string' ? rawConteudo.trim() : '';

    if (!conteudo) {
      throw new AppError(400, 'Conteúdo da mensagem é obrigatório');
    }

    const doacao = await getDoacaoById(doacaoId);
    if (!doacao) {
      throw new AppError(404, 'Doação não encontrada');
    }
    assertDoacaoParticipant(doacao, req.userId);

    const mensagem = await addMensagem(req.userId, doacaoId, conteudo);
    return res.status(201).json(mensagem);
  } catch (err) {
    return next(err);
  }
};

const getMensagemByIdHandler = async (req, res, next) => {
  try {
    const id_mensagem = parsePositiveInt(req.params.id_mensagem, 'id_mensagem');
    const mensagem = await getMensagemById(id_mensagem);
    if (!mensagem) {
      throw new AppError(404, 'Mensagem não encontrada');
    }
    assertDoacaoParticipant(mensagem.doacao, req.userId);

    return res.status(200).json(mensagem);
  } catch (err) {
    return next(err);
  }
};

const deleteMensagemHandler = async (req, res, next) => {
  try {
    const id_mensagem = parsePositiveInt(req.params.id_mensagem, 'id_mensagem');
    const mensagem = await getMensagemById(id_mensagem);
    if (!mensagem) {
      throw new AppError(404, 'Mensagem não encontrada');
    }
    if (mensagem.autorId !== Number(req.userId)) {
      throw new AppError(403, 'Apenas o autor pode remover esta mensagem');
    }

    const deleted = await deleteMensagem(id_mensagem);
    return res.status(200).json({ message: 'Mensagem removida', data: deleted });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getAllMensagensHandler,
  getMensagensByDoacaoHandler,
  addMensagemHandler,
  getMensagemByIdHandler,
  deleteMensagemHandler,
};
