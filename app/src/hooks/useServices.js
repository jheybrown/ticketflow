// hooks/useServices.js
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import serviceService from "../services/serviceService";
import toast from "react-hot-toast";

export const useServices = (departmentId = null) => {
  const queryClient = useQueryClient();

  // Query: Get all service types
  const { data: serviceTypes, isLoading: loadingTypes } = useQuery({
    queryKey: ["service-types"],
    queryFn: () => serviceService.getServiceTypes(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Query: Get department services
  const { data: departmentServices, isLoading: loadingDeptServices } = useQuery(
    {
      queryKey: ["department-services", departmentId],
      queryFn: () => serviceService.getDepartmentServices(departmentId),
      enabled: !!departmentId,
      staleTime: 2 * 60 * 1000,
    },
  );

  // Mutation: Create service type
  const createServiceType = useMutation({
    mutationFn: (data) => serviceService.createServiceType(data),
    onSuccess: () => {
      queryClient.invalidateQueries(["service-types"]);
      toast.success("Tipo de serviço criado com sucesso");
    },
    onError: () => toast.error("Erro ao criar tipo de serviço"),
  });

  // Mutation: Update service type
  const updateServiceType = useMutation({
    mutationFn: ({ id, data }) => serviceService.updateServiceType(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["service-types"]);
      toast.success("Tipo de serviço atualizado");
    },
    onError: () => toast.error("Erro ao atualizar tipo de serviço"),
  });

  // Mutation: Delete service type
  const deleteServiceType = useMutation({
    mutationFn: (id) => serviceService.deleteServiceType(id),
    onSuccess: () => {
      queryClient.invalidateQueries(["service-types"]);
      toast.success("Tipo de serviço removido");
    },
    onError: () => toast.error("Erro ao remover tipo de serviço"),
  });

  // Mutation: Assign service to department
  const assignService = useMutation({
    mutationFn: ({ departmentId, data }) =>
      serviceService.assignServiceToDepartment(departmentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["department-services", departmentId]);
      toast.success("Serviço associado ao departamento");
    },
    onError: () => toast.error("Erro ao associar serviço"),
  });

  // Mutation: Remove service from department
  const removeService = useMutation({
    mutationFn: ({ departmentId, serviceTypeId }) =>
      serviceService.removeServiceFromDepartment(departmentId, serviceTypeId),
    onSuccess: () => {
      queryClient.invalidateQueries(["department-services", departmentId]);
      toast.success("Serviço removido do departamento");
    },
    onError: () => toast.error("Erro ao remover serviço"),
  });

  // Mutation: Create subcategory
  const createSubcategory = useMutation({
    mutationFn: ({ departmentServiceId, data }) =>
      serviceService.createSubcategory(departmentServiceId, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["department-services", departmentId]);
      toast.success("Subcategoria criada");
    },
    onError: () => toast.error("Erro ao criar subcategoria"),
  });

  // Mutation: Update subcategory
  const updateSubcategory = useMutation({
    mutationFn: ({ id, data }) => serviceService.updateSubcategory(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["department-services", departmentId]);
      toast.success("Subcategoria atualizada");
    },
    onError: () => toast.error("Erro ao atualizar subcategoria"),
  });

  // Mutation: Delete subcategory
  const deleteSubcategory = useMutation({
    mutationFn: (id) => serviceService.deleteSubcategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries(["department-services", departmentId]);
      toast.success("Subcategoria removida");
    },
    onError: () => toast.error("Erro ao remover subcategoria"),
  });

  return {
    // Data
    serviceTypes,
    departmentServices,

    // Loading states
    loadingTypes,
    loadingDeptServices,

    // Mutations
    createServiceType,
    updateServiceType,
    deleteServiceType,
    assignService,
    removeService,
    createSubcategory,
    updateSubcategory,
    deleteSubcategory,

    // Helper methods
    getServiceIcon: serviceService.getServiceIcon,
    getPriorityColor: serviceService.getPriorityColor,
    getPriorityLabel: serviceService.getPriorityLabel,
  };
};
