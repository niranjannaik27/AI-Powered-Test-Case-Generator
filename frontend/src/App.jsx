import { useState } from 'react';
import { Menu, Sparkles } from 'lucide-react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import UploadSection from './components/UploadSection';
import TestCasesTable from './components/TestCasesTable';
import Sidebar from './components/Sidebar';
import './App.css';

function App() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [selectedUploadId, setSelectedUploadId] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true); // Default open for desktop

  // Handle successful upload - trigger table refresh and select the new upload
  const handleUploadSuccess = (result) => {
    setRefreshTrigger((prev) => prev + 1);
    if (result.uploadId) {
      setSelectedUploadId(result.uploadId);
    }
  };

  const handleSelectUpload = (id) => {
    setSelectedUploadId(id);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 font-sans text-slate-900">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover theme="light" />

      {/* Sidebar Wrapper with Transition */}
      <div
        className={`
          transition-all duration-300 ease-in-out overflow-hidden shadow-xl z-20
          ${isSidebarOpen ? 'w-72' : 'w-0'}
        `}
      >
        <Sidebar
          isOpen={true}
          selectedUploadId={selectedUploadId}
          onSelect={handleSelectUpload}
          refreshTrigger={refreshTrigger}
        />
      </div>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col h-full relative min-w-0">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 shrink-0 z-10 sticky top-0">
          <div className="w-full px-8 py-4 flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 bg-white border border-slate-200 rounded-lg shadow-sm hover:bg-slate-50 hover:text-indigo-600 transition-all text-slate-500"
              title={isSidebarOpen ? "Close Sidebar" : "Open Sidebar"}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                  Business Challenge – IQV007
                </h1>
                <p className="text-xs text-slate-500 font-medium">Automated Test Case Generation</p>
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <main className="flex-1 overflow-y-auto bg-slate-50/50 p-8 scroll-smooth">
          <div className="max-w-6xl mx-auto space-y-10 pb-10">
            {/* Upload Section */}
            <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <UploadSection onUploadSuccess={handleUploadSuccess} />
            </section>

            {/* Test Cases Table Section */}
            <section className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
              <div className="mb-6 flex items-end justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Generated Test Cases</h2>
                  <p className="text-slate-500 mt-1">View, filter, and export your AI-generated test cases</p>
                </div>
              </div>
              <TestCasesTable
                refreshTrigger={refreshTrigger}
                uploadId={selectedUploadId}
              />
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;