import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50">
        <div className="w-12 h-12 border-4 border-rose-400 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-600 font-medium">Carregando...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-rose-100 via-white to-amber-100 text-center px-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-3">
          Ops! Você precisa estar logado.
        </h1>
        <p className="text-gray-600 mb-6">
          Para acessar esta página, entre na sua conta ou crie uma nova gratuitamente.
        </p>
        <div className="flex gap-4">
          <Link
            to="/login"
            className="px-5 py-2 rounded-lg bg-rose-500 text-white font-medium shadow hover:bg-rose-600 transition"
          >
            Fazer Login
          </Link>
          <Link
            to="/"
            className="px-5 py-2 rounded-lg border border-rose-400 text-rose-500 font-medium shadow hover:bg-rose-50 transition"
          >
            Voltar à Página Inicial
          </Link>
        </div>
      </div>
    );
  }

  return children;
}