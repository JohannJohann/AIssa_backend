"use client";

import { useState, useEffect } from "react";
import UploadComponent from "../components/UploadComponent";
import ModelVisualization from "../components/ModelVisualization";
import JsonView from "@uiw/react-json-view";
import { apiService } from "../lib/api.service";
import { EXPECTED_ITERATIONS } from "../lib/constants";

type TabType = "uploads" | "models" | "reference";

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>("uploads");
  const [modelData, setModelData] = useState<string>();
  const [defaultModelData, setDefaultModelData] = useState<string>();
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingDefault, setIsLoadingDefault] = useState(true);
  const [currentQuery, setCurrentQuery] = useState<string>("");
  const [streamProgress, setStreamProgress] = useState<number>(0);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  const fetchModel = async () => {
    try {
      const result = await apiService.getModel();
      if (result.success) {
        setModelData(result.data?.content);
      } else {
        setModelData(undefined);
      }
    } catch (error) {
      console.error("Error fetching model:", error);
      setModelData(undefined);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchDefaultModel = async () => {
    try {
      const result = await apiService.getDefaultModel();
      if (result.success) {
        setDefaultModelData(result.data);
      } else {
        setDefaultModelData(undefined);
      }
    } catch (error) {
      console.error("Error fetching default model:", error);
      setDefaultModelData(undefined);
    } finally {
      setIsLoadingDefault(false);
    }
  };

  const handleRegenerateModel = async (prompt?: string) => {
    try {
      setIsGenerating(true);
      setStreamProgress(0);
      setCurrentQuery("");

      await apiService.regenerateModelWithStream(
        prompt,
        (data) => {
          // Display the query if it exists
          if (data.query) {
            setCurrentQuery(data.query);
          }

          // Update progress (increment by 1 for each message, max EXPECTED_ITERATIONS)
          setStreamProgress((prev) => Math.min(prev + 1, EXPECTED_ITERATIONS));
        },
        (error) => {
          console.error("Stream error:", error);
          setIsGenerating(false);
        },
        async () => {
          setIsGenerating(false);
          setStreamProgress(EXPECTED_ITERATIONS); // Ensure progress is complete
          await fetchModel();
        }
      );
    } catch (error) {
      console.error("Error regenerating model:", error);
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    fetchModel();
    fetchDefaultModel();
  }, []);

  const tabs = [
    { id: "uploads" as TabType, label: "1. Uploads" },
    { id: "models" as TabType, label: "2. Generated Model" },
    { id: "reference" as TabType, label: "Base Reference" },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case "uploads":
        return <UploadComponent />;
      case "models":
        return (
          <ModelVisualization
            modelData={isLoading ? undefined : parseModelData(modelData ?? "")}
            onRegenerateModel={handleRegenerateModel}
            currentQuery={currentQuery}
            streamProgress={streamProgress}
            isGenerating={isGenerating}
          />
        );
      case "reference":
        const referenceData = isLoadingDefault
          ? undefined
          : typeof defaultModelData === "string"
          ? JSON.parse(defaultModelData)
          : defaultModelData;
        return (
          <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-lg p-6">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Reference model for a good selling strategy
              </h2>
              <h3 className="text-lg text-gray-800 mb-4">
                This models defines the mindset of a good selling strategy
                <br />
                First part, the DATA object, defining all the information you
                need to know before you sell your product.
                <br />
                Second part, the METHODS, defining optimal guidelines for your
                selling calls. This is the structural fundation of the RAG
                pipeline.
              </h3>
            </div>
            <div className="border border-gray-200 rounded-lg">
              {referenceData ? (
                <div className="p-4">
                  <div className="mb-4">
                    <span className="inline-block bg-green-100 text-green-800 text-xs font-semibold px-2.5 py-0.5 rounded">
                      JSON base model
                    </span>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-md overflow-x-auto max-h-96 overflow-y-auto">
                    <JsonView
                      value={referenceData}
                      style={{
                        backgroundColor: "transparent",
                        fontSize: "14px",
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
                      <strong>Type:</strong> {typeof referenceData} |
                      <strong> Size:</strong>{" "}
                      {JSON.stringify(referenceData).length} characters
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
                    Modèle de référence non disponible
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    Le modèle de référence est en cours de chargement
                  </p>
                </div>
              )}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="h-[80vh] mx-auto space-y-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            AI Smart Sales Assistant (AISSA)
          </h1>
          <p className="text-gray-600">
            Coupling human knowledge, IA, RAG, and human-in-the loop validation,
            to prototype a smart selling assistant.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white shadow-sm rounded-lg h-full">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 w-full" aria-label="Tabs">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`${
                    activeTab === tab.id
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  } whitespace-nowrap py-4 px-6 border-b-2 font-medium text-sm transition-colors flex flex-grow-1 justify-center`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">{renderTabContent()}</div>
        </div>
      </div>
    </div>
  );
}

const parseModelData = (data: string) => {
  let cleanedData = data.replace(/```json|```/g, "").trim();

  // console.log(cleanedData, JSON.parse(cleanedData))
  // return ''
  return cleanedData.length > 0
    ? JSON.parse(JSON.parse(cleanedData))
    : undefined;
};
