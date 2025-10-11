"use client";

import { useState } from "react";
import JsonView from "@uiw/react-json-view";
import { EXPECTED_ITERATIONS } from "../lib/constants";

interface ModelVisualizationProps {
  modelData?: object;
  onRegenerateModel?: (prompt?: string) => void;
  currentQuery?: string;
  streamProgress?: number;
  isGenerating?: boolean;
}

export default function ModelVisualization({
  modelData,
  onRegenerateModel,
  currentQuery = "",
  streamProgress = 0,
  isGenerating = false,
}: ModelVisualizationProps) {
  const [prompt, setPrompt] = useState("");

  const handleRegenerate = async () => {
    if (onRegenerateModel) {
      try {
        await onRegenerateModel(prompt);
      } finally {
      }
    }
  };

  const progressPercentage = Math.trunc(
    (streamProgress / EXPECTED_ITERATIONS) * 100
  );

  return (
    <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-lg p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 relative group cursor-help">
          Generated selling strategy
          <span className="ml-2 text-blue-500 text-sm">ℹ️</span>
          <div className="absolute left-0 top-full mt-2 w-80 p-3 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
            Main constraint : the ouput ALWAYS has to respect the EXACT json
            format of the base reference (tab 3)
          </div>
        </h2>
        <h3 className="text-lg text-gray-800 mb-4">
          Here is your generated selling strategy, based on your data and our
          expertise, built with a AI (gpt-4o-mini) + Rag (Pinecone) pipeline.
        </h3>
      </div>

      <div className="border border-gray-200 rounded-lg">
        {modelData ? (
          <div className="p-4">
            <div className="mb-4">
              <span className="inline-block bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">
                JSON Model
              </span>
            </div>
            <div className="bg-gray-50 p-4 rounded-md overflow-x-auto max-h-90 overflow-y-auto">
              <JsonView
                value={modelData}
                style={{
                  backgroundColor: "transparent",
                  fontSize: "14px",
                  maxHeight: "20vh",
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
                <strong> Size:</strong> {JSON.stringify(modelData).length}{" "}
                characters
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
              No existing model
            </p>
            <p className="text-sm text-gray-500 mt-2">
              Upload files, then generate the model
            </p>
          </div>
        )}
      </div>
      {/* Prompt Input and Regenerate Button */}
      <div className="flex gap-4 items-end">
        <div className="flex-1">
          {!isGenerating && (
            <>
              <label
                htmlFor="prompt-input"
                className="block text-sm font-medium text-gray-700 mb-2 mt-4 relative group cursor-help"
              >
                Regeneration prompt
                <span className="ml-2 text-blue-500 text-sm">ℹ️</span>
                <div className="absolute left-0 top-full mt-2 w-80 p-3 bg-gray-900 text-white text-sm font-bold rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                  Your instructions can only affect the values fields, not the
                  structure of the model itself
                </div>
              </label>
              <input
                id="prompt-input"
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={!modelData || isGenerating}
                placeholder={
                  !modelData
                    ? "Launch a first generation first, to enable prompting"
                    : "Enter your prompt to customize the generated model"
                }
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed"
              />
            </>
          )}

          {/* Progress Bar */}
          {isGenerating && (
            <div className="mt-3">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>
                  {currentQuery.length > 0
                    ? currentQuery
                    : "RAG in progress ..."}
                </span>
                <span>{progressPercentage} %</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>
        <button
          onClick={handleRegenerate}
          disabled={isGenerating}
          className="bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
        >
          {isGenerating
            ? "Generating..."
            : !modelData
            ? "Generate model"
            : "Regenarate model"}
        </button>
      </div>
    </div>
  );
}
