export interface UploadData {
  files: File[];
  relevance: "High" | "Normal";
}

export interface UploadResponse {
  success: boolean;
  message: string;
  data?: any;
}

class ApiService {
  private baseUrl: string;

  constructor() {
    this.baseUrl =
      process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
  }

  async uploadDocuments(data: UploadData): Promise<UploadResponse> {
    try {
      const formData = new FormData();

      // Append all files
      data.files.forEach((file, index) => {
        formData.append(`files`, file);
      });

      formData.append("relevance", data.relevance);

      const response = await fetch(`${this.baseUrl}/documents`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return {
        success: true,
        message: `${data.files.length} file(s) uploaded successfully`,
        data: result,
      };
    } catch (error) {
      console.error("Upload error:", error);
      return {
        success: false,
        message: error instanceof Error ? error.message : "Upload failed",
      };
    }
  }

  async regenerateModel(prompt?: string): Promise<UploadResponse> {
    try {
      const body = prompt ? JSON.stringify({ prompt }) : undefined;

      const response = await fetch(`${this.baseUrl}/referentials/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return {
        success: true,
        message: "Modèle régénéré avec succès",
        data: result,
      };
    } catch (error) {
      console.error("Regenerate model error:", error);
      return {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Échec de la régénération du modèle",
      };
    }
  }

  async regenerateModelWithStream(
    prompt?: string,
    onProgress?: (data: any) => void,
    onError?: (error: string) => void,
    onComplete?: (data: any) => void
  ): Promise<void> {
    try {
      const body = prompt ? JSON.stringify({ prompt }) : undefined;

      const response = await fetch(
        `${this.baseUrl}/referentials/generate-stream`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "text/event-stream",
          },
          body,
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("Response body is not readable");
      }

      const decoder = new TextDecoder();
      let buffer = "";

      try {
        while (true) {
          const { done, value } = await reader.read();

          if (done) {
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");

          // Keep the last incomplete line in the buffer
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.trim() === "") continue;

            if (line.startsWith("data: ")) {
              const data = line.slice(6); // Remove "data: " prefix

              if (data === "[DONE]") {
                onComplete?.(null);
                return;
              }

              try {
                const parsedData = JSON.parse(data);
                if (parsedData.type === "complete") {
                  onComplete?.(null);
                } else {
                  onProgress?.(parsedData);
                }
              } catch (parseError) {
                console.warn("Failed to parse SSE data:", data);
                onProgress?.({ message: data });
              }
            } else if (line.startsWith("event: ")) {
              // Handle event types if needed
              const eventType = line.slice(7);
              if (eventType === "error") {
                // Next data line should contain error info
                console.log(line);
              } else if (eventType === "complete") {
                // Generation completed
                onComplete?.(null);
              }
            }
          }
        }
      } finally {
        reader.releaseLock();
      }
    } catch (error) {
      console.error("Regenerate model with stream error:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Échec de la régénération du modèle avec streaming";
      onError?.(errorMessage);
    }
  }

  async getModel(): Promise<UploadResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/referentials`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const text = await response.text();
      if (text.length > 0) {
        const result = JSON.parse(text);
        return {
          success: true,
          message: "Modèle récupéré avec succès",
          data: result,
        };
      } else {
        return {
          success: true,
          data: {},
          message: "No data",
        };
      }
    } catch (error) {
      console.error("Get model error:", error);
      return {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Échec de la récupération du modèle",
      };
    }
  }

  async getDefaultModel(): Promise<UploadResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/common`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return {
        success: true,
        message: "Modèle récupéré avec succès",
        data: result[0]["SellingModelReference"],
      };
    } catch (error) {
      console.error("Get model error:", error);
      return {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Échec de la récupération du modèle",
      };
    }
  }
}

export const apiService = new ApiService();
