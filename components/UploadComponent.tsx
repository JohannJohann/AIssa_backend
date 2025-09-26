'use client';

import { useState } from 'react';
import { apiService, UploadData } from '../lib/api.service';

export default function UploadComponent() {
  const [files, setFiles] = useState<File[]>([]);
  const [relevance, setRelevance] = useState<'High' | 'Normal'>('Normal');
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState<string>('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    if (selectedFiles.length > 0) {
      // Check file types
      const allowedTypes = [
        'audio/',
        'application/pdf',
        'text/'
      ];
      
      const invalidFiles = selectedFiles.filter(file =>
        !allowedTypes.some(type => file.type.startsWith(type))
      );
      
      if (invalidFiles.length > 0) {
        setMessage(`Invalid file types detected: ${invalidFiles.map(f => f.name).join(', ')}. Please select only audio, PDF, or text files.`);
        setMessageType('error');
        setFiles([]);
      } else {
        setFiles(selectedFiles);
        setMessage('');
        setMessageType('');
      }
    }
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    
    if (files.length === 0) {
      setMessage('Please select at least one file to upload');
      setMessageType('error');
      return;
    }

    setIsUploading(true);
    setMessage('');
    setMessageType('');

    const uploadData: UploadData = {
      files,
      relevance
    };

    try {
      const result = await apiService.uploadDocuments(uploadData);
      
      if (result.success) {
        setMessage(result.message);
        setMessageType('success');
        // Reset form
        setFiles([]);
        setRelevance('Normal');
        // Reset file input
        const fileInput = document.getElementById('file-input') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
      } else {
        setMessage(result.message);
        setMessageType('error');
      }
    } catch (error) {
      setMessage('An unexpected error occurred');
      setMessageType('error');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white shadow-lg rounded-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
        Upload des documents
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* File Input */}
        <div>
          <label htmlFor="file-input" className="block text-sm font-medium text-gray-700 mb-2">
            Sélectionnez les documents (Un ou plusieurs)
          </label>
          <input
            id="file-input"
            type="file"
            multiple
            onChange={handleFileChange}
            accept="audio/*,application/pdf"
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 border border-gray-300 rounded-md cursor-pointer"
            disabled={isUploading}
          />
          
          {/* Selected Files Display */}
          {files.length > 0 && (
            <div className="mt-3 space-y-2">
              <p className="text-sm font-medium text-gray-700">
                Fichiers sélectionnés  ({files.length}):
              </p>
              <div className="max-h-32 overflow-y-auto space-y-1">
                {files.map((file, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                    <span className="text-sm text-gray-600 truncate flex-1">
                      {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      className="ml-2 text-red-500 hover:text-red-700 text-sm font-medium"
                      disabled={isUploading}
                    >
                      Suppr.
                    </button>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-500">
                Taille totale : {(files.reduce((sum, file) => sum + file.size, 0) / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          )}
        </div>

        {/* Relevance Selection */}
        <div>
          <label htmlFor="relevance" className="block text-sm font-medium text-gray-700 mb-2">
            Pertinence
          </label>
          <select
            id="relevance"
            value={relevance}
            onChange={(e) => setRelevance(e.target.value as 'High' | 'Normal')}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            disabled={isUploading}
          >
            <option value="Normal">Normale</option>
            <option value="High">Elevée</option>
          </select>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={files.length === 0 || isUploading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isUploading ? 'Uploading...' : `Uploader ${files.length > 0 ? files.length : ''} Document${files.length !== 1 ? 's' : ''}`}
        </button>
      </form>

      {/* Message Display */}
      {message && (
        <div className={`mt-4 p-3 rounded-md ${
          messageType === 'success' 
            ? 'bg-green-100 text-green-700 border border-green-300' 
            : 'bg-red-100 text-red-700 border border-red-300'
        }`}>
          {message}
        </div>
      )}
    </div>
  );
}