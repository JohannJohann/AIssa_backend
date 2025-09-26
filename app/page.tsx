'use client';

import { useState, useEffect } from 'react';
import UploadComponent from '../components/UploadComponent';
import ModelVisualization from '../components/ModelVisualization';
import { apiService } from '../lib/api.service';

export default function Home() {
  const [modelData, setModelData] = useState<string>();
  const [isLoading, setIsLoading] = useState(true);

  const fetchModel = async () => {
    try {
      const result = await apiService.getModel();
      if (result.success) {
        setModelData(result.data?.content);
      } else {
        setModelData(undefined);
      }
    } catch (error) {
      console.error('Error fetching model:', error);
      setModelData(undefined);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegenerateModel = async (prompt?: string) => {
    try {
      const result = await apiService.regenerateModel(prompt);
      if (result.success) {
        // Refresh the model data after regeneration
        await fetchModel();
      }
    } catch (error) {
      console.error('Error regenerating model:', error);
    }
  };

  useEffect(() => {
    fetchModel();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Constructeur de référentiels
          </h1>
          <p className="text-gray-600">
            Ajoutez ici les documents qui contiennent des informations sur vos processus de vente
          </p>
        </div>
        
        <UploadComponent />
        
        <ModelVisualization 
          modelData={isLoading ? undefined : parseModelData(modelData?? "")}
          onRegenerateModel={handleRegenerateModel}
        />
      </div>
    </div>
  );
}

const parseModelData = (data: string) => {
  let cleanedData = data.replace(/```json|```/g, '').trim()
    console.log(cleanedData, JSON.parse(cleanedData))
    // return ''
  return cleanedData.length > 0 ? JSON.parse(JSON.parse(cleanedData)):undefined
}