import api from "./api";

const listarCategorias = async () => {
  const res = await api.get("/categorias");
  return res.data;
};

export default { listarCategorias };
