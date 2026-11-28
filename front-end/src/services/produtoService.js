import api from "./api";

const buscarProdutos = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
  );
  const response = await api.get("/produtos", { params: cleanParams });
  return response.data;
};

const buscarProdutoPorId = async (id_produto) => {
  const response = await api.get(`/produtos/${id_produto}`);
  return response.data;
};

const adicionarProduto = async (payload) => {
  const response = await api.post("/produtos", payload);
  return response.data;
};

const editarProduto = async (id_produto, payload) => {
  const response = await api.put(`/produtos/${id_produto}`, payload);
  return response.data;
};

const deletarProduto = async (id_produto) => {
  const response = await api.delete(`/produtos/${id_produto}`);
  return response.data;
};

export default {
  buscarProdutos,
  buscarProdutoPorId,
  adicionarProduto,
  editarProduto,
  deletarProduto,
};
