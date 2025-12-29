import { useState, useEffect } from 'react';
import { FileText, Trash2, Clock, ChevronRight } from 'lucide-react';
import { toast } from 'react-toastify';
import { fetchHistory, deleteUpload } from '../services/api';

const Sidebar = ({ isOpen, selectedUploadId, onSelect, refreshTrigger }) => {
    const [history, setHistory] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadHistory = async () => {
            setIsLoading(true);
            try {
                const response = await fetchHistory();
                setHistory(response.data || []);

                if (!selectedUploadId && response.data && response.data.length > 0) {
                    onSelect(response.data[0].id);
                }
            } catch (err) {
                console.error('Error loading history:', err);
                setError('Failed to load history');
            } finally {
                setIsLoading(false);
            }
        };

        loadHistory();
    }, [refreshTrigger, selectedUploadId, onSelect]);

    const handleDelete = async (e, id) => {
        e.stopPropagation();
        if (window.confirm('Are you sure you want to delete this file and all its test cases?')) {
            try {
                await deleteUpload(id);
                const response = await fetchHistory();
                setHistory(response.data || []);

                if (selectedUploadId === id) {
                    const newHistory = response.data || [];
                    onSelect(newHistory.length > 0 ? newHistory[0].id : null);
                }
                toast.success('File deleted successfully');
            } catch (err) {
                toast.error('Failed to delete file');
                console.error(err);
            }
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    };

    return (
        <div className="w-full h-full bg-white border-r border-slate-200 flex flex-col shrink-0 overflow-hidden shadow-sm">
            {/* Header */}
            <div className="p-6 border-b border-slate-100 bg-white shrink-0">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2.5 whitespace-nowrap tracking-tight">
                    <div className="p-2 bg-indigo-50 rounded-lg">
                        <Clock className="w-5 h-5 text-indigo-600" />
                    </div>
                    History
                </h2>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {isLoading ? (
                    <div className="flex justify-center p-8">
                        <div className="animate-spin rounded-full h-6 w-6 border-2 border-indigo-500 border-t-transparent"></div>
                    </div>
                ) : error ? (
                    <div className="p-4 text-sm text-rose-500 text-center bg-rose-50 rounded-lg border border-rose-100">
                        {error}
                    </div>
                ) : history.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-8 text-center text-slate-400 space-y-2">
                        <FileText className="w-8 h-8 opacity-50" />
                        <p className="text-sm font-medium">No files yet</p>
                    </div>
                ) : (
                    history.map((item) => (
                        <div
                            key={item.id}
                            onClick={() => onSelect(item.id)}
                            className={`
                group relative flex items-center justify-between p-3.5 rounded-xl cursor-pointer transition-all duration-200 border
                ${selectedUploadId === item.id
                                    ? 'bg-indigo-50/80 border-indigo-100 shadow-sm'
                                    : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-100'}
              `}
                        >
                            <div className="flex items-center gap-3.5 overflow-hidden min-w-0">
                                <div className={`
                  p-2 rounded-lg shrink-0 transition-colors
                  ${selectedUploadId === item.id
                                        ? 'bg-indigo-100 text-indigo-600'
                                        : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200'}
                `}>
                                    <FileText className="w-4 h-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className={`text-sm font-semibold truncate transition-colors ${selectedUploadId === item.id ? 'text-indigo-900' : 'text-slate-700'
                                        }`}>
                                        {item.filename}
                                    </p>
                                    <p className={`text-xs truncate transition-colors ${selectedUploadId === item.id ? 'text-indigo-500' : 'text-slate-400'
                                        }`}>
                                        {formatDate(item.created_at)}
                                    </p>
                                </div>
                            </div>

                            {selectedUploadId === item.id && (
                                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-indigo-500 rounded-r-full"></div>
                            )}

                            <button
                                onClick={(e) => handleDelete(e, item.id)}
                                className={`
                  p-1.5 rounded-lg transition-all duration-200 shrink-0 ml-2
                  ${selectedUploadId === item.id
                                        ? 'text-indigo-400 hover:text-rose-500 hover:bg-rose-50'
                                        : 'text-slate-300 hover:text-rose-500 hover:bg-rose-50 opacity-0 group-hover:opacity-100'}
                `}
                                title="Delete file"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Sidebar;