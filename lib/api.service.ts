export interface UploadData {
  files: File[];
  relevance: 'High' | 'Normal';
}

export interface UploadResponse {
  success: boolean;
  message: string;
  data?: any;
}

class ApiService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';
  }

  async uploadDocuments(data: UploadData): Promise<UploadResponse> {
    try {
      const formData = new FormData();
      
      // Append all files
      data.files.forEach((file, index) => {
        formData.append(`files`, file);
      });
      
      formData.append('relevance', data.relevance);

      const response = await fetch(`${this.baseUrl}/documents`, {
        method: 'POST',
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
      console.error('Upload error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Upload failed',
      };
    }
  }

  async regenerateModel(prompt?: string): Promise<UploadResponse> {
    try {
      const body = prompt ? JSON.stringify({ prompt }) : undefined;
      
      const response = await fetch(`${this.baseUrl}/referentials/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return {
        success: true,
        message: 'Modèle régénéré avec succès',
        data: result,
      };
    } catch (error) {
      console.error('Regenerate model error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Échec de la régénération du modèle',
      };
    }
  }

  async getModel(): Promise<UploadResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/referentials`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return {
        success: true,
        message: 'Modèle récupéré avec succès',
        data: result,
      };
    } catch (error) {
      console.error('Get model error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Échec de la récupération du modèle',
      };
    }
  }
}

export const apiService = new ApiService();