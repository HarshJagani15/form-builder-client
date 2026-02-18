import { apiRequest } from "../../../config/apiClient";
import type { FormData } from "../types";

const API = "http://localhost:4000/api/v1/forms";
export const getForms = () => {
  return apiRequest<FormData[]>(API);
};

export const getFormById = (id: string) => {
  return apiRequest<FormData>(`${API}/${id}`);
};

export const createForm = (data: FormData) => {
  return apiRequest<FormData>(API, {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const updateForm = (id: string, data: FormData) => {
  return apiRequest<FormData>(`${API}/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};

export const submitFormResponse = (id: string, responseData: any) => {
  return apiRequest(`${API}/${id}/submit`, {
    method: "POST",
    body: JSON.stringify(responseData),
  });
};

export const getFormResponses = (id: string) => {
  return apiRequest(`${API}/${id}/responses`);
};
