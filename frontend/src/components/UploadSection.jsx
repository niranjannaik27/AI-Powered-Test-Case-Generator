import { useState } from 'react';
import { Upload, Loader2, FileText, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { uploadDocument } from '../services/api';

const UploadSection = ({ onUploadSuccess }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    validateAndSetFile(file);
  };

  const validateAndSetFile = (file) => {
    if (file) {
      if (file.type !== 'application/pdf') {
        toast.error('Please select a PDF file');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size must be less than 10MB');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    validateAndSetFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedFile) {
      toast.error('Please select a PDF file');
      return;
    }

    setIsLoading(true);

    try {
      const result = await uploadDocument(selectedFile);

      setSelectedFile(null);
      document.querySelector('input[type="file"]').value = '';

      if (onUploadSuccess) {
        onUploadSuccess(result);
      }

      toast.success(`Success! ${result.message}`);
    } catch (err) {
      toast.error(err.message || 'Failed to upload and generate test cases');
      console.error('Upload error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 rounded-xl shadow-sm shadow-indigo-200">
              <Upload className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">Upload Requirement Document</h2>
              <p className="text-sm text-slate-500">Upload your PDF to generate test cases automatically</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className="relative group"
            >
              <label
                htmlFor="pdf-upload"
                className={`
                  flex flex-col items-center justify-center w-full h-48 
                  border-2 border-dashed rounded-xl cursor-pointer transition-all duration-300
                  ${isDragging
                    ? 'border-indigo-500 bg-indigo-50/50 scale-[1.01]'
                    : selectedFile
                      ? 'border-emerald-400 bg-emerald-50/30'
                      : 'border-slate-300 bg-slate-50 hover:bg-slate-100 hover:border-slate-400'}
                `}
              >
                <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
                  {selectedFile ? (
                    <div className="animate-in fade-in zoom-in duration-300">
                      <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-3 mx-auto">
                        <FileText className="w-8 h-8 text-emerald-600" />
                      </div>
                      <p className="text-sm font-semibold text-emerald-700">{selectedFile.name}</p>
                      <p className="text-xs text-emerald-600 mt-1">
                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                      <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Ready to process
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className={`
                        w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-colors duration-300
                        ${isDragging ? 'bg-indigo-100' : 'bg-slate-200 group-hover:bg-slate-300'}
                      `}>
                        <Upload className={`w-8 h-8 transition-colors duration-300 ${isDragging ? 'text-indigo-600' : 'text-slate-500'}`} />
                      </div>
                      <p className="text-sm text-slate-600 font-medium">
                        <span className="text-indigo-600 hover:underline">Click to upload</span> or drag and drop
                      </p>
                      <p className="text-xs text-slate-400 mt-2">PDF files only (Max 10MB)</p>
                    </>
                  )}
                </div>
                <input
                  id="pdf-upload"
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  disabled={isLoading}
                  className="hidden"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={!selectedFile || isLoading}
              className={`
                w-full py-3.5 px-6 rounded-xl text-white font-semibold shadow-lg shadow-indigo-200
                transition-all duration-300 flex items-center justify-center gap-2.5
                ${!selectedFile || isLoading
                  ? 'bg-slate-300 cursor-not-allowed shadow-none'
                  : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-300 hover:-translate-y-0.5 active:translate-y-0'}
              `}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Processing Document...</span>
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5" />
                  <span>Generate Test Cases</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UploadSection;