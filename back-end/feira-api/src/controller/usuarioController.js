const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const usuarioModel = require('../models/usuarioModel');
const { getJwtSecret } = require('../config/env');
const { AppError, parsePositiveInt } = require('../utils/errors');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeOptionalText(value) {
  if (value === undefined) return undefined;
  if (value === null) return null;
  const trimmed = String(value).trim();
  return trimmed.length > 0 ? trimmed : null;
}

function signUserToken(usuario) {
  return jwt.sign(
    { id: usuario.id_usuario, email: usuario.email },
    getJwtSecret(),
    { expiresIn: '1d' }
  );
}

const getAllUsuariosHandler = async (req, res, next) => {
  try {
    const usuarios = await usuarioModel.getAllUsuarios();
    return res.json(usuarios);
  } catch (err) {
    return next(err);
  }
};

const getUsuarioByIdHandler = async (req, res, next) => {
  try {
    const rawId = req.params.id_usuario ?? req.params.id ?? req.params.idUsuario;
    const id = parsePositiveInt(rawId, 'ID do usuário');

    const includePrivate = id === req.userId;
    const usuario = await usuarioModel.getUsuarioById(id, includePrivate);
    if (!usuario) {
      throw new AppError(404, 'Usuário não encontrado');
    }

    return res.json(usuario);
  } catch (err) {
    return next(err);
  }
};

const addUsuarioHandler = async (req, res, next) => {
  try {
    const rawName = req.body.name ?? req.body.nome;
    const rawEmail = req.body.email;
    const password = req.body.password ?? req.body.senha;

    const nome = typeof rawName === 'string' ? rawName.trim() : '';
    const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';

    if (nome.length < 2) {
      throw new AppError(400, 'Nome é obrigatório e deve ter pelo menos 2 caracteres');
    }
    if (!EMAIL_REGEX.test(email)) {
      throw new AppError(400, 'Email inválido');
    }
    if (typeof password !== 'string' || password.length < 6) {
      throw new AppError(400, 'A senha é obrigatória e deve ter pelo menos 6 caracteres');
    }

    const existente = await usuarioModel.getUsuarioByEmail(email);
    if (existente) {
      throw new AppError(409, 'Email já cadastrado');
    }

    const senhaHash = await bcrypt.hash(password, 10);

    const novo = await usuarioModel.createUsuario({
      nome,
      email,
      senhaHash,
      telefone: normalizeOptionalText(req.body.telefone),
      cidade: normalizeOptionalText(req.body.cidade),
      bairro: normalizeOptionalText(req.body.bairro),
      avatarUrl: normalizeOptionalText(req.body.avatarUrl),
    });

    const token = signUserToken(novo);
    return res.status(201).json({ ...novo, token });
  } catch (err) {
    if (err?.code === 'P2002') {
      return next(new AppError(409, 'Email já cadastrado'));
    }
    return next(err);
  }
};

const updateUsuarioHandler = async (req, res, next) => {
  try {
    const rawId = req.params.id_usuario ?? req.params.id ?? req.params.idUsuario;
    const id = parsePositiveInt(rawId, 'ID do usuário');

    if (id !== req.userId) {
      throw new AppError(403, 'Você não tem permissão para alterar outro usuário');
    }

    const data = {};
    const rawName = req.body.name ?? req.body.nome;
    if (rawName !== undefined) {
      const nome = String(rawName).trim();
      if (nome.length < 2) {
        throw new AppError(400, 'Nome deve ter pelo menos 2 caracteres');
      }
      data.nome = nome;
    }

    if (req.body.email !== undefined) {
      const email = String(req.body.email).trim().toLowerCase();
      if (!EMAIL_REGEX.test(email)) {
        throw new AppError(400, 'Email inválido');
      }
      data.email = email;
    }

    if (req.body.telefone !== undefined) data.telefone = normalizeOptionalText(req.body.telefone);
    if (req.body.cidade !== undefined) data.cidade = normalizeOptionalText(req.body.cidade);
    if (req.body.bairro !== undefined) data.bairro = normalizeOptionalText(req.body.bairro);
    if (req.body.avatarUrl !== undefined) data.avatarUrl = normalizeOptionalText(req.body.avatarUrl);

    if (req.body.password !== undefined || req.body.senha !== undefined) {
      throw new AppError(400, 'Use a rota /api/usuarios/me/password para alterar a senha');
    }

    if (Object.keys(data).length === 0) {
      throw new AppError(400, 'Nenhum campo válido informado para atualização');
    }

    const updated = await usuarioModel.updateUsuario(id, data);
    return res.json(updated);
  } catch (err) {
    if (err?.code === 'P2002') {
      return next(new AppError(409, 'Email já está em uso por outra conta'));
    }
    return next(err);
  }
};

const changePasswordHandler = async (req, res, next) => {
  try {
    const current = req.body.current ?? req.body.senhaAtual;
    const nextPassword = req.body.next ?? req.body.novaSenha;

    if (!current || typeof current !== 'string') {
      throw new AppError(400, 'Senha atual é obrigatória');
    }
    if (!nextPassword || typeof nextPassword !== 'string' || nextPassword.length < 6) {
      throw new AppError(400, 'Nova senha deve ter pelo menos 6 caracteres');
    }

    const usuario = await usuarioModel.getUsuarioAuthById(req.userId);
    if (!usuario) {
      throw new AppError(404, 'Usuário não encontrado');
    }

    const senhaCorreta = await bcrypt.compare(current, usuario.senhaHash);
    if (!senhaCorreta) {
      throw new AppError(401, 'Senha atual incorreta');
    }

    const senhaHash = await bcrypt.hash(nextPassword, 10);
    await usuarioModel.updateUsuario(req.userId, { senhaHash });

    return res.json({ message: 'Senha alterada com sucesso' });
  } catch (err) {
    return next(err);
  }
};

const deleteUsuarioHandler = async (req, res, next) => {
  try {
    const rawId = req.params.id_usuario ?? req.params.id ?? req.params.idUsuario;
    const id = parsePositiveInt(rawId, 'ID do usuário');

    if (id !== req.userId) {
      throw new AppError(403, 'Você não tem permissão para remover outro usuário');
    }

    await usuarioModel.deleteUsuario(id);
    return res.json({ message: 'Usuário deletado com sucesso' });
  } catch (err) {
    if (err?.code === 'P2003') {
      return next(
        new AppError(409, 'Não é possível excluir a conta enquanto houver produtos, doações ou mensagens vinculadas')
      );
    }
    return next(err);
  }
};

const loginUsuario = async (req, res, next) => {
  try {
    const rawEmail = req.body.email;
    const password = req.body.password ?? req.body.senha;

    const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
    if (!email || !password) {
      throw new AppError(400, 'Email e senha são obrigatórios');
    }

    const usuario = await usuarioModel.getUsuarioByEmail(email);
    if (!usuario) {
      throw new AppError(401, 'Email ou senha inválidos');
    }

    const senhaCorreta = await bcrypt.compare(password, usuario.senhaHash);
    if (!senhaCorreta) {
      throw new AppError(401, 'Email ou senha inválidos');
    }

    const token = signUserToken(usuario);
    const { senhaHash: _, ...safeUser } = usuario;

    return res.json({ token, user: safeUser });
  } catch (err) {
    return next(err);
  }
};

const getMe = async (req, res, next) => {
  try {
    const id = parsePositiveInt(req.userId, 'ID do usuário');
    const usuario = await usuarioModel.getUsuarioById(id, true);
    if (!usuario) {
      throw new AppError(404, 'Usuário não encontrado');
    }
    return res.json(usuario);
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getAllUsuariosHandler,
  getUsuarioByIdHandler,
  addUsuarioHandler,
  updateUsuarioHandler,
  changePasswordHandler,
  deleteUsuarioHandler,
  loginUsuario,
  getMe,
};