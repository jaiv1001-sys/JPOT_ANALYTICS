"use client";

import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import axios from "axios";
import { motion } from "framer-motion";
import { UploadCloud, CheckCircle, AlertCircle, FileSpreadsheet } from "lucide-react";

export default function UploadDataset() {
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [datasetInfo, setDatasetInfo] = useState<any>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;
    
    const file = acceptedFiles[0];
    setUploading(true);
    setError(null);
    setSuccess(false);
    setDatasetInfo(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post("http://localhost:8000/datasets/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      setSuccess(true);
      setDatasetInfo(response.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to upload dataset");
    } finally {
      setUploading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "text/csv": [".csv"],
      "application/vnd.ms-excel": [".xls"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
    },
    multiple: false,
  });

  return (
    <div className="w-full max-w-2xl mx-auto p-6 rounded-2xl bg-white/5 backdrop-blur-lg border border-white/10 shadow-2xl">
      <h2 className="text-2xl font-bold text-white mb-6">Upload Dataset</h2>
      
      <div
        {...getRootProps()}
        className={`relative overflow-hidden rounded-xl border-2 border-dashed transition-all duration-300 ease-in-out p-12 text-center cursor-pointer
          ${isDragActive ? "border-blue-500 bg-blue-500/10" : "border-gray-500/50 hover:border-gray-400 hover:bg-white/5"}
        `}
      >
        <input {...getInputProps()} />
        
        <div className="flex flex-col items-center justify-center space-y-4">
          <motion.div
            animate={{ y: isDragActive ? -10 : 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <UploadCloud className={`w-16 h-16 ${isDragActive ? "text-blue-400" : "text-gray-400"}`} />
          </motion.div>
          
          <div className="text-gray-300">
            {isDragActive ? (
              <p className="text-lg font-medium text-blue-400">Drop the file here ...</p>
            ) : (
              <div>
                <p className="text-lg font-medium">Drag & drop your CSV or Excel file here</p>
                <p className="text-sm text-gray-500 mt-1">or click to browse from your computer</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {uploading && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 flex items-center justify-center space-x-3 text-blue-400"
        >
          <div className="w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
          <p>Uploading and analyzing dataset...</p>
        </motion.div>
      )}

      {error && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex items-center text-red-400"
        >
          <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />
          <p>{error}</p>
        </motion.div>
      )}

      {success && datasetInfo && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 p-6 bg-green-500/10 border border-green-500/30 rounded-xl"
        >
          <div className="flex items-center text-green-400 mb-4">
            <CheckCircle className="w-6 h-6 mr-3" />
            <h3 className="text-lg font-semibold">Upload Successful!</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-black/20 p-4 rounded-lg flex items-center space-x-3">
              <FileSpreadsheet className="text-gray-400 w-5 h-5" />
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider">Rows</p>
                <p className="text-xl font-bold text-white">{datasetInfo.row_count?.toLocaleString() || "N/A"}</p>
              </div>
            </div>
            <div className="bg-black/20 p-4 rounded-lg flex items-center space-x-3">
              <FileSpreadsheet className="text-gray-400 w-5 h-5" />
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider">Columns</p>
                <p className="text-xl font-bold text-white">{datasetInfo.column_count || "N/A"}</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
