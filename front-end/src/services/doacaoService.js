import api from "./api";

const getAllDoacoes = async (params = {}) => {
  const response = await api.get("/doacoes", { params });
  return response.data;
};

const buscarDoacoesFeitas = async (id_usuario) => {
  const response = await api.get(`/doacoes`, { params: { doadorId: id_usuario } });
  return response.data;
};

const buscarDoacoesRecebidas = async (id_usuario) => {
  const response = await api.get(`/doacoes`, { params: { receptorId: id_usuario } });
  return response.data;
};

const getDoacaoById = async (id_doacao) => {
  const response = await api.get(`/doacoes/${id_doacao}`);
  return response.data;
};

const createDoacao = async (payload) => {
  const response = await api.post("/doacoes", payload);
  return response.data;
};

const updateDoacao = async (id_doacao, payload) => {
  const response = await api.put(`/doacoes/${id_doacao}`, payload);
  return response.data;
};

const deleteDoacao = async (id_doacao) => {
  const response = await api.delete(`/doacoes/${id_doacao}`);
  return response.data;
};

export default {
  getAllDoacoes,
  getDoacaoById,
  createDoacao,
  updateDoacao,
  deleteDoacao,
  buscarDoacoesFeitas,
  buscarDoacoesRecebidas,
};
