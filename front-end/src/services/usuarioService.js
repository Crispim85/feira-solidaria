import api from "./api";

const login = async (email, senha) => {
  const response = await api.post("/usuarios/login", { email, senha });
  return response.data;
};

const getMe = async () => {
  const response = await api.get("/usuarios/me");
  return response.data;
};

const alterarSenha = async (current, next) => {
  const response = await api.put("/usuarios/me/password", { current, next });
  return response.data;
};

const buscarDados = async () => {
  const response = await api.get("/usuarios");
  return response.data;
};

const buscarDadosUsuario = async (id) => {
  const response = await api.get(`/usuarios/${id}`);
  return response.data;
};

const addNovoUsuario = async (payload) => {
  const response = await api.post("/usuarios", payload);
  return response.data;
};

const editarDadosUsuario = async (id, payload) => {
  const response = await api.put(`/usuarios/${id}`, payload);
  return response.data;
};

const deletarDadosUsuario = async (id) => {
  const response = await api.delete(`/usuarios/${id}`);
  return response.data;
};

export default {
  login,
  getMe,
  alterarSenha,
  buscarDados,
  buscarDadosUsuario,
  addNovoUsuario,
  editarDadosUsuario,
  deletarDadosUsuario,
};
