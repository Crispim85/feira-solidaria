const prisma = require('../prisma');

const SAFE_USER_SELECT = {
  id_usuario: true,
  nome: true,
  email: true,
  telefone: true,
  cidade: true,
  bairro: true,
  avatarUrl: true,
  createdAt: true,
  updatedAt: true,
};

const PUBLIC_USER_SELECT = {
  id_usuario: true,
  nome: true,
  cidade: true,
  bairro: true,
  avatarUrl: true,
  createdAt: true,
};

const getAllUsuarios = async () => {
  return prisma.usuario.findMany({
    select: PUBLIC_USER_SELECT,
    orderBy: { nome: 'asc' },
  });
};

const getUsuarioById = async (id, includePrivate = false) => {
  return prisma.usuario.findUnique({
    where: { id_usuario: Number(id) },
    select: includePrivate ? SAFE_USER_SELECT : PUBLIC_USER_SELECT,
  });
};

const getUsuarioAuthById = async (id) => {
  return prisma.usuario.findUnique({
    where: { id_usuario: Number(id) },
  });
};

const getUsuarioByEmail = async (email) => {
  return prisma.usuario.findUnique({
    where: { email },
  });
};

const createUsuario = async (data) => {
  return prisma.usuario.create({
    data,
    select: SAFE_USER_SELECT,
  });
};

const updateUsuario = async (id, data) => {
  return prisma.usuario.update({
    where: { id_usuario: Number(id) },
    data,
    select: SAFE_USER_SELECT,
  });
};

const deleteUsuario = async (id) => {
  return prisma.usuario.delete({
    where: { id_usuario: Number(id) },
  });
};

module.exports = {
  SAFE_USER_SELECT,
  PUBLIC_USER_SELECT,
  getAllUsuarios,
  getUsuarioById,
  getUsuarioAuthById,
  getUsuarioByEmail,
  createUsuario,
  updateUsuario,
  deleteUsuario,
};
