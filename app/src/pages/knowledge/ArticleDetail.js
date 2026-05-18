import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiThumbsUp,
  FiThumbsDown,
  FiEye,
  FiCalendar,
  FiUser,
} from "react-icons/fi";
import ReactMarkdown from "react-markdown";
import api from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";

const ArticleDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [helpfulFeedback, setHelpfulFeedback] = useState(null);

  useEffect(() => {
    fetchArticle();
  }, [id]);

  const fetchArticle = async () => {
    try {
      const response = await api.get(`/knowledge/${id}`);
      setArticle(response.data);
    } catch (error) {
      console.error("Erro ao carregar artigo:", error);
      navigate("/knowledge");
    } finally {
      setLoading(false);
    }
  };

  const handleHelpful = async (isHelpful) => {
    if (helpfulFeedback) return;

    try {
      await api.post(`/knowledge/${id}/feedback`, { helpful: isHelpful });
      setHelpfulFeedback(isHelpful);
      fetchArticle(); // Refresh to update counts
    } catch (error) {
      console.error("Erro ao registrar feedback:", error);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!article) return null;

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => navigate("/knowledge")}
        className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <FiArrowLeft className="mr-2" />
        Voltar para Base de Conhecimento
      </button>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {article.title}
          </h1>

          <div className="flex items-center space-x-6 text-sm text-gray-500 mb-6 pb-4 border-b">
            <div className="flex items-center">
              <FiEye className="mr-1" size={14} />
              {article.views || 0} visualizações
            </div>
            <div className="flex items-center">
              <FiCalendar className="mr-1" size={14} />
              {new Date(article.created_at).toLocaleDateString()}
            </div>
            <div className="flex items-center">
              <FiUser className="mr-1" size={14} />
              {article.author_name || "Administrador"}
            </div>
          </div>

          <div className="prose max-w-none">
            <ReactMarkdown>{article.content}</ReactMarkdown>
          </div>

          <div className="mt-8 pt-6 border-t text-center">
            <p className="text-gray-700 mb-4">Este artigo foi útil?</p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => handleHelpful(true)}
                disabled={helpfulFeedback !== null}
                className={`flex items-center px-6 py-2 rounded-lg transition ${
                  helpfulFeedback === true
                    ? "bg-green-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-green-50"
                }`}
              >
                <FiThumbsUp className="mr-2" />
                Sim ({article.helpful_count || 0})
              </button>
              <button
                onClick={() => handleHelpful(false)}
                disabled={helpfulFeedback !== null}
                className={`flex items-center px-6 py-2 rounded-lg transition ${
                  helpfulFeedback === false
                    ? "bg-red-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-red-50"
                }`}
              >
                <FiThumbsDown className="mr-2" />
                Não ({article.not_helpful_count || 0})
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArticleDetail;
