import React, { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  TextField,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  InputAdornment,
  CircularProgress,
} from "@mui/material";
import {
  Search as SearchIcon,
  Visibility as ViewIcon,
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
} from "@mui/icons-material";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";

const KnowledgeBase = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const { data: articles, isLoading } = useQuery({
    queryKey: ["knowledge-articles", searchTerm, selectedCategory],
    queryFn: async () => {
      const response = await api.get("/knowledge", {
        params: { search: searchTerm, category: selectedCategory },
      });
      return response.data;
    },
  });

  const categories = [
    { id: "all", name: "Todos" },
    { id: "technical", name: "Suporte Técnico" },
    { id: "billing", name: "Financeiro" },
    { id: "hr", name: "RH" },
    { id: "general", name: "Geral" },
  ];

  if (isLoading) return <LoadingSpinner />;

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Base de Conhecimento
      </Typography>
      <Typography variant="body1" color="textSecondary" mb={3}>
        Encontre respostas rápidas para suas dúvidas
      </Typography>

      {/* Busca */}
      <Paper sx={{ p: 3, mb: 4, borderRadius: 2 }}>
        <TextField
          fullWidth
          placeholder="Buscar artigos..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          size="large"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Paper>

      {/* Categorias */}
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 4 }}>
        {categories.map((category) => (
          <Chip
            key={category.id}
            label={category.name}
            onClick={() => setSelectedCategory(category.id)}
            sx={{
              bgcolor: selectedCategory === category.id ? "#dc2626" : "#e2e8f0",
              color: selectedCategory === category.id ? "white" : "#475569",
              "&:hover": {
                bgcolor:
                  selectedCategory === category.id ? "#b91c1c" : "#cbd5e1",
              },
            }}
          />
        ))}
      </Box>

      {/* Artigos */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
        {articles?.map((article) => (
          <Box key={article.id} sx={{ flex: "1 1 350px" }}>
            <Card
              sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                borderRadius: 2,
              }}
            >
              <CardContent sx={{ flex: 1 }}>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  {article.title}
                </Typography>
                <Typography
                  variant="body2"
                  color="textSecondary"
                  sx={{ mb: 2 }}
                >
                  {article.summary || article.content.substring(0, 150)}...
                </Typography>
                <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                  <Chip
                    icon={<ViewIcon />}
                    label={`${article.views || 0} visualizações`}
                    size="small"
                    variant="outlined"
                  />
                  {article.helpful_count > 0 && (
                    <Chip
                      icon={<ThumbUpIcon />}
                      label={article.helpful_count}
                      size="small"
                      variant="outlined"
                    />
                  )}
                </Box>
              </CardContent>
              <CardActions sx={{ p: 2, pt: 0 }}>
                <Button
                  size="small"
                  onClick={() => navigate(`/knowledge/${article.id}`)}
                  sx={{ color: "#dc2626" }}
                >
                  Ler artigo
                </Button>
              </CardActions>
            </Card>
          </Box>
        ))}
      </Box>

      {articles?.length === 0 && (
        <Paper sx={{ p: 4, textAlign: "center", borderRadius: 2 }}>
          <Typography variant="body1" color="textSecondary">
            Nenhum artigo encontrado. Tente uma busca diferente.
          </Typography>
        </Paper>
      )}
    </Box>
  );
};

export default KnowledgeBase;
