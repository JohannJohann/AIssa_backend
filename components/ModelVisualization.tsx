'use client';

import { useState } from 'react';
import JsonView from '@uiw/react-json-view';

interface ModelVisualizationProps {
  modelData?: object;
  onRegenerateModel?: (prompt?: string) => void;
}

export default function ModelVisualization({
  modelData,
  onRegenerateModel
}: ModelVisualizationProps) {
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [prompt, setPrompt] = useState('');

  const handleRegenerate = async () => {
    if (onRegenerateModel) {
      setIsRegenerating(true);
      try {
        await onRegenerateModel(prompt);
      } finally {
        setIsRegenerating(false);
      }
    }
  };


  return (
    <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-lg p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          Visualisation du modèle de vente
        </h2>
        
        {/* Prompt Input and Regenerate Button */}
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <label htmlFor="prompt-input" className="block text-sm font-medium text-gray-700 mb-2">
              Prompt de régénération
            </label>
            <input
              id="prompt-input"
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={!modelData || isRegenerating}
              placeholder={!modelData ? "Le prompt sera actif après une première génération" : "Entrez votre prompt pour personnaliser la régénération..."}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed"
            />
          </div>
          <button
            onClick={handleRegenerate}
            disabled={isRegenerating}
            className="bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
          >
            {isRegenerating ? 'Régénération...' : 'Regénérer le modèle'}
          </button>
        </div>
      </div>

      <div className="border border-gray-200 rounded-lg">
        {modelData ? (
          <div className="p-4">
            <div className="mb-4">
              <span className="inline-block bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">
                Modèle JSON
              </span>
            </div>
            <div className="bg-gray-50 p-4 rounded-md overflow-x-auto max-h-96 overflow-y-auto">
              <JsonView
                value={modelData}
                style={{
                  backgroundColor: 'transparent',
                  fontSize: '14px',
                }}
                displayDataTypes={false}
                displayObjectSize={false}
                enableClipboard={true}
                collapsed={false}
                shortenTextAfterLength={0}
              />
            </div>
            <div className="mt-4 text-sm text-gray-600">
              <p>
                <strong>Type:</strong> {typeof modelData} | 
                <strong> Taille:</strong> {JSON.stringify(modelData).length} caractères
              </p>
            </div>
          </div>
        ) : (
          <div className="p-8 text-center">
            <div className="text-gray-400 mb-4">
              <svg 
                className="mx-auto h-12 w-12" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" 
                />
              </svg>
            </div>
            <p className="text-lg text-gray-600 font-medium">
              Pas de modèle existant
            </p>
            <p className="text-sm text-gray-500 mt-2">
              Uploadez des documents, puis générez le modèle
            </p>
          </div>
        )}
      </div>
    </div>
  );
}