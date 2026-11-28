const {
  listarDoacoes,
  buscarDoacaoPorId,
  criarDoacao,
  atualizarDoacao,
  deletarDoacao,
} = require('../services/doacaoService');

const getAllDoacoesHandler = async (req, res, next) => {
  try {
    const doacoes = await listarDoacoes(req.query, req.userId);
    return res.status(200).json(doacoes);
  } catch (err) {
    return next(err);
  }
};

const getDoacaoByIdHandler = async (req, res, next) => {
  try {
    const doacao = await buscarDoacaoPorId(req.params.id_doacao, req.userId);
    return res.status(200).json(doacao);
  } catch (err) {
    return next(err);
  }
};

const addDoacaoHandler = async (req, res, next) => {
  try {
    const doacao = await criarDoacao(req.body, req.userId);
    return res.status(201).json(doacao);
  } catch (err) {
    return next(err);
  }
};

const updateDoacaoHandler = async (req, res, next) => {
  try {
    const doacao = await atualizarDoacao(req.params.id_doacao, req.body, req.userId);
    return res.status(200).json(doacao);
  } catch (err) {
    return next(err);
  }
};

const deleteDoacaoHandler = async (req, res, next) => {
  try {
    await deletarDoacao(req.params.id_doacao, req.userId);
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getAllDoacoesHandler,
  getDoacaoByIdHandler,
  addDoacaoHandler,
  updateDoacaoHandler,
  deleteDoacaoHandler,
};
