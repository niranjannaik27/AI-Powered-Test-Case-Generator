import { useState, useEffect } from 'react';
import { Download, Filter, ChevronDown, Eye, X, Search, MoreVertical } from 'lucide-react';
import { toast } from 'react-toastify';
import { fetchTestCases, exportCSV } from '../services/api';

// Internal Modal Component
const StepsModal = ({ isOpen, onClose, testCase }) => {
  if (!isOpen || !testCase) return null;

  const { title, steps, expected_result } = testCase.test_case_json || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm transition-all duration-300">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200 border border-slate-100">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 flex items-start justify-between bg-slate-50/50">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 border border-indigo-200">
                {testCase.module_name}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${testCase.priority === 'High' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                  testCase.priority === 'Medium' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                    'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}>
                {testCase.priority} Priority
              </span>
            </div>
            <h3 className="text-xl font-bold text-slate-900 leading-tight">
              {title || 'Test Case Details'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-8">
          {/* Steps Section */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
              Test Steps
            </h4>
            <div className="bg-slate-50 rounded-xl p-1 border border-slate-100">
              {steps && steps.length > 0 ? (
                <div className="space-y-1">
                  {steps.map((step, index) => (
                    <div key={index} className="flex gap-4 p-3 hover:bg-white rounded-lg transition-colors group">
                      <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-indigo-100 text-indigo-600 text-xs font-bold mt-0.5 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                        {index + 1}
                      </span>
                      <p className="text-slate-700 text-sm leading-relaxed pt-0.5">{step}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-slate-400 italic text-sm">No steps defined.</div>
              )}
            </div>
          </div>

          {/* Expected Result Section */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Expected Result
            </h4>
            <div className="bg-emerald-50/50 rounded-xl p-5 border border-emerald-100 text-emerald-900 text-sm leading-relaxed shadow-sm">
              {expected_result || 'No expected result defined.'}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-all shadow-sm hover:shadow"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
};

const TestCasesTable = ({ refreshTrigger, uploadId }) => {
  const [testCases, setTestCases] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    type: '',
    priority: '',
  });
  const [isExporting, setIsExporting] = useState(false);

  // Modal State
  const [selectedTestCase, setSelectedTestCase] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch test cases on mount, when filters change, or when refreshTrigger changes
  useEffect(() => {
    const loadTestCases = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Include uploadId in filters
        const response = await fetchTestCases({ ...filters, uploadId });
        setTestCases(response.data || []);
      } catch (err) {
        setError(err.message || 'Failed to load test cases');
        console.error('Error fetching test cases:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadTestCases();
  }, [filters, refreshTrigger, uploadId]);

  // Handle filter changes
  const handleFilterChange = (filterName, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterName]: value,
    }));
  };

  // Handle CSV export
  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      await exportCSV();
      toast.success('CSV exported successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to export CSV');
      console.error('Export error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const openModal = (testCase) => {
    setSelectedTestCase(testCase);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedTestCase(null);
  };

  return (
    <>
      <div className="w-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Filter Bar */}
        <div className="p-5 bg-white border-b border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-100 rounded-lg text-slate-500">
                <Filter className="w-4 h-4" />
              </div>

              {/* Type Filter */}
              <div className="relative group">
                <select
                  value={filters.type}
                  onChange={(e) => handleFilterChange('type', e.target.value)}
                  className="appearance-none bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-10 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all cursor-pointer min-w-[140px]"
                >
                  <option value="">All Types</option>
                  <option value="Positive">Positive</option>
                  <option value="Negative">Negative</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none group-hover:text-slate-600 transition-colors" />
              </div>

              {/* Priority Filter */}
              <div className="relative group">
                <select
                  value={filters.priority}
                  onChange={(e) => handleFilterChange('priority', e.target.value)}
                  className="appearance-none bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-10 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all cursor-pointer min-w-[140px]"
                >
                  <option value="">All Priorities</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none group-hover:text-slate-600 transition-colors" />
              </div>
            </div>

            {/* Export Button */}
            <button
              onClick={handleExportCSV}
              disabled={isExporting || testCases.length === 0}
              className="bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700 font-semibold py-2.5 px-4 rounded-xl shadow-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm"
            >
              <Download className="w-4 h-4" />
              <span>{isExporting ? 'Exporting...' : 'Export CSV'}</span>
            </button>
          </div>
        </div>

        {/* Table Container */}
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="p-16 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-indigo-600 border-t-transparent"></div>
              <p className="mt-4 text-sm font-medium text-slate-500">Loading test cases...</p>
            </div>
          ) : error ? (
            <div className="p-16 text-center">
              <div className="bg-rose-50 border border-rose-100 text-rose-600 px-4 py-3 rounded-xl inline-block text-sm font-medium">
                {error}
              </div>
            </div>
          ) : testCases.length === 0 ? (
            <div className="p-16 text-center">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-slate-500 text-sm font-medium">No test cases found. Upload a document to generate test cases.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-16">
                    #
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-48">
                    Module
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-32">
                    Type
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-32">
                    Priority
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-32 text-center">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100">
                {testCases.map((testCase, index) => {
                  const testCaseJson = testCase.test_case_json || {};
                  const typeColor = testCase.test_type === 'Positive'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-500/10'
                    : 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-500/10';

                  const priorityColor =
                    testCase.priority === 'High' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                      testCase.priority === 'Medium' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                        'bg-sky-50 text-sky-700 border-sky-200';

                  return (
                    <tr key={testCase.id} className="hover:bg-slate-50/80 transition-colors group">
                      <td className="px-6 py-4 text-sm text-slate-400 font-medium">
                        {index + 1}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700 font-medium">
                        {testCase.module_name || 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-900">
                        <div className="font-semibold line-clamp-2 leading-snug" title={testCaseJson.title}>
                          {testCaseJson.title || 'Untitled Test Case'}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${typeColor}`}>
                          {testCase.test_type || 'N/A'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${priorityColor}`}>
                          {testCase.priority || 'N/A'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => openModal(testCase)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 rounded-lg transition-all shadow-sm hover:shadow"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View Steps
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Results Count Footer */}
        {!isLoading && !error && testCases.length > 0 && (
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 text-xs font-medium text-slate-500 flex justify-between items-center">
            <span>Showing {testCases.length} test case{testCases.length !== 1 ? 's' : ''}</span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            </span>
          </div>
        )}
      </div>

      {/* Steps Modal */}
      <StepsModal
        isOpen={isModalOpen}
        onClose={closeModal}
        testCase={selectedTestCase}
      />
    </>
  );
};

export default TestCasesTable;