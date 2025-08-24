// frontend/src/api/client.ts
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from "axios";

/**
 * Axios client configuration for MSDIAL Web App
 */
class ApiClient {
  private client: AxiosInstance;

  constructor(baseURL: string = "/api") {
    this.client = axios.create({
      baseURL,
      timeout: 60000, // 60s timeout
      headers: {
        "Content-Type": "application/json",
      },
      withCredentials: false, // set to true if backend requires cookies
    });

    // Request interceptor
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        console.log(`[API REQUEST] ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        console.error("[API REQUEST ERROR]", error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        console.log(
          `[API RESPONSE] ${response.status} ${response.config.url}`,
          response.data
        );
        return response;
      },
      (error) => {
        if (error.response) {
          console.error(
            `[API ERROR] ${error.response.status} ${error.response.config.url}`,
            error.response.data
          );
        } else {
          console.error("[API ERROR] Network/Server down", error.message);
        }
        return Promise.reject(error);
      }
    );
  }

  /** Generic GET request */
  public async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.get<T>(url, config);
    return response.data;
  }

  /** Generic POST request */
  public async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.post<T>(url, data, config);
    return response.data;
  }

  /** Generic PUT request */
  public async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.put<T>(url, data, config);
    return response.data;
  }

  /** Generic DELETE request */
  public async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.delete<T>(url, config);
    return response.data;
  }

  /** Special case: File upload (e.g. project upload) */
  public async upload<T>(url: string, file: File, extraData?: Record<string, any>): Promise<T> {
    const formData = new FormData();
    formData.append("file", file);
    if (extraData) {
      Object.entries(extraData).forEach(([key, value]) => {
        formData.append(key, value as any);
      });
    }

    const response = await this.client.post<T>(url, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  }
}

// Export a single client instance
const apiClient = new ApiClient(
  process.env.REACT_APP_API_URL || "http://localhost:8000/api"
);

export default apiClient;