import React, { useState, useRef } from 'react';
import { Upload, X, CheckCircle2, Loader2 } from 'lucide-react';
import API from '../api/axios'; // Central axios instance import

const ReceiptLogger = ({ onClose, onAddExpense }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [fileName, setFileName] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setFileName(file.name);
      setSelectedImage(URL.createObjectURL(file));
    }
  };

  const handleSaveReceipt = async () => {
    if (!selectedFile) {
      alert("Please select a receipt image first!");
      return;
    }

    try {
      setIsScanning(true);

      const formData = new FormData();
      // Field name backend upload.single("receipt") se match honi chahiye
      formData.append("receipt", selectedFile);

      // Central API Instance usage
      const response = await API.post("/expenses/scan-receipt", formData);

      if (response.data.success || response.data.transaction) {
        alert("Receipt scanned & saved successfully!");
        
        if (onAddExpense) {
          onAddExpense(response.data.transaction);
        }
        onClose();
      }
    } catch (error) {
      console.error("Receipt Scanning Error:", error);
      alert(error.response?.data?.error || "Failed to scan receipt. Please try again.");
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="w-full max-w-md glass-card rounded-2xl p-6 text-center space-y-6 bg-slate-900 border border-slate-800 text-white">
        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <h3 className="font-bold text-white text-base">Receipt OCR Scanner</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white" disabled={isScanning}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
        />

        <div
          onClick={() => !isScanning && fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-700 hover:border-indigo-500 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition bg-slate-800/30 hover:bg-slate-800/60"
        >
          {selectedImage ? (
            <div className="space-y-3 w-full">
              <img
                src={selectedImage}
                alt="Receipt preview"
                className="max-h-40 mx-auto rounded-lg object-contain border border-slate-700"
              />
              <p className="text-xs text-slate-300 font-medium truncate">{fileName}</p>
            </div>
          ) : (
            <>
              <Upload className="w-8 h-8 text-indigo-400 mb-2" />
              <p className="text-xs text-slate-300 font-medium">
                Click to upload receipt or bill image
              </p>
              <p className="text-[10px] text-slate-500 mt-1">Supports PNG, JPG, WEBP, JPEG</p>
            </>
          )}
        </div>

        {isScanning && (
          <div className="flex items-center justify-center gap-2 text-indigo-400 text-xs font-medium">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>AI scanning receipt details...</span>
          </div>
        )}

        {selectedImage && !isScanning && (
          <button
            onClick={handleSaveReceipt}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-xl text-sm transition flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Confirm & Process Receipt</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default ReceiptLogger;