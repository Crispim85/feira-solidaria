class AppError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}

function parsePositiveInt(value, fieldName = 'ID') {
  const str = String(value ?? '').trim();
  if (!/^\d+$/.test(str)) {
    throw new AppError(400, `${fieldName} inválido`);
  }
  const parsed = Number(str);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new AppError(400, `${fieldName} inválido`);
  }
  return parsed;
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  if (err?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return res.status(400).json({ error: 'Corpo JSON inválido' });
  }

  if (err?.code === 'P2002') {
    return res.status(409).json({ error: 'Já existe um registro com esses dados únicos' });
  }

  if (err?.code === 'P2025') {
    return res.status(404).json({ error: 'Registro não encontrado' });
  }

  if (err?.code === 'P2003') {
    return res.status(409).json({
      error: 'Operação não permitida pois existem registros relacionados vinculados',
    });
  }

  console.error('Erro não tratado na API:', err);
  return res.status(500).json({ error: 'Erro interno no servidor' });
}

module.exports = {
  AppError,
  parsePositiveInt,
  errorHandler,
};
