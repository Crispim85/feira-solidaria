import api from "./api";

const listarMensagens = async () => {
  const response = await api.get("/mensagens");
  return response.data;
};

const buscarPorDoacao = async (doacaoId) => {
  const response = await api.get(`/mensagens/doacao/${doacaoId}`);
  return response.data;
};

const enviarMensagem = async (doacaoId, conteudo) => {
  const response = await api.post("/mensagens", { doacaoId, conteudo });
  return response.data;
};

const deletarMensagem = async (id_mensagem) => {
  const response = await api.delete(`/mensagens/${id_mensagem}`);
  return response.data;
};

export default {
  listarMensagens,
  buscarPorDoacao,
  enviarMensagem,
  deletarMensagem,
};
