import React, { useState } from 'react';
import { Folder, FileText, File, AlertCircle, CheckCircle2, ChevronRight, Search, Download, X } from 'lucide-react';
import { libraryData, type LibraryItem } from '../data/library';
import clsx from 'clsx';

export const LibraryView: React.FC = () => {
    const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['1']));
    const [showSearch, setShowSearch] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const toggleFolder = (id: string) => {
        const newExpanded = new Set(expandedFolders);
        if (newExpanded.has(id)) {
            newExpanded.delete(id);
        } else {
            newExpanded.add(id);
        }
        setExpandedFolders(newExpanded);
    };

    const renderItem = (item: LibraryItem, depth = 0) => {
        const isExpanded = expandedFolders.has(item.id);
        // const hasChildren = item.children && item.children.length > 0;

        return (
            <div key={item.id}>
                <div
                    className={clsx(
                        "flex items-center gap-2 p-2 hover:bg-white/5 rounded-lg cursor-pointer transition-colors",
                        depth > 0 && "ml-6"
                    )}
                    onClick={() => {
                        if (item.type === 'folder') {
                            toggleFolder(item.id);
                        } else if (item.url) {
                            window.open(item.url, '_blank');
                        }
                    }}
                >
                    {item.type === 'folder' && (
                        <ChevronRight size={16} className={clsx("text-gray-500 transition-transform", isExpanded && "rotate-90")} />
                    )}

                    {item.type === 'folder' ? (
                        <Folder size={20} className="text-yellow-500 fill-yellow-500/20" />
                    ) : item.type === 'pdf' ? (
                        <FileText size={20} className="text-red-400" />
                    ) : item.type === 'markdown' ? (
                        <FileText size={20} className="text-blue-400" />
                    ) : (
                        <File size={20} className="text-gray-400" />
                    )}

                    <span className="flex-1 text-sm text-gray-200 truncate">{item.name}</span>

                    {item.status === 'error' && <div className="w-2 h-2 rounded-full bg-red-500" />}
                    {item.status === 'synced' && <Download size={14} className="text-blue-400" />}
                    <ChevronRight size={14} className="text-gray-600" />
                </div>

                {item.type === 'folder' && isExpanded && item.children && (
                    <div className="border-l border-white/5 ml-3">
                        {item.children.map((child: LibraryItem) => renderItem(child, depth + 1))}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="space-y-6 relative">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold text-white">Wissen</h2>
                    <p className="text-gray-400 mt-1">Knowledge Base & Study Archive</p>
                </div>
                <button
                    onClick={() => setShowSearch(true)}
                    className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-300 hover:text-white transition-colors flex items-center gap-2"
                >
                    <Search size={20} />
                    <span className="hidden md:inline">Search Studies</span>
                </button>
            </div>

            <div className="bg-surface rounded-xl border border-white/5 overflow-hidden min-h-[600px]">
                <div className="p-4 border-b border-white/5 bg-black/20 flex items-center gap-2 text-sm text-gray-400">
                    <span>/</span>
                    <span className="text-white">root</span>
                </div>
                <div className="p-4">
                    {libraryData.map((item: LibraryItem) => renderItem(item))}
                </div>
            </div>

            {/* Search Modal Mock */}
            {showSearch && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-surface w-full max-w-2xl rounded-xl border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="p-4 border-b border-white/10 flex items-center gap-3">
                            <Search className="text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search for studies (Unpaywall, PubMed)..."
                                className="flex-1 bg-transparent outline-none text-white placeholder:text-gray-500"
                                autoFocus
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            <button onClick={() => setShowSearch(false)} className="text-gray-400 hover:text-white" title="Suche schließen">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6 bg-black/20">
                            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 mb-6">
                                <div className="flex items-start gap-3">
                                    <AlertCircle className="text-blue-400 shrink-0 mt-0.5" size={18} />
                                    <div>
                                        <h4 className="text-sm font-bold text-blue-400">Verwendete APIs:</h4>
                                        <ul className="text-xs text-blue-200/70 list-disc list-inside mt-1 space-y-1">
                                            <li>Unpaywall API (Open Access PDFs)</li>
                                            <li>PubMed Central (PMC Artikel)</li>
                                            <li>Bekannte Open-Access-Publisher</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            {searchQuery && (
                                <div className="space-y-4">
                                    <h4 className="text-sm font-bold text-white">Ergebnisse:</h4>

                                    <div className="bg-white/5 rounded-lg p-4 border border-white/5 hover:border-primary/50 transition-colors cursor-pointer">
                                        <div className="flex items-start gap-3">
                                            <CheckCircle2 className="text-green-500 shrink-0 mt-1" size={16} />
                                            <div>
                                                <h5 className="font-bold text-white text-sm">Sports Performance Enhancement: Evidence-Based Approaches</h5>
                                                <div className="flex items-center gap-2 mt-2">
                                                    <span className="bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">Springer (check OA)</span>
                                                    <span className="text-blue-400 text-xs hover:underline">PDF öffnen</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white/5 rounded-lg p-4 border border-white/5 opacity-60">
                                        <div className="flex items-start gap-3">
                                            <X className="text-red-500 shrink-0 mt-1" size={16} />
                                            <div>
                                                <h5 className="font-bold text-white text-sm">Multimodal Pain Therapy for Chronic Back Pain</h5>
                                                <p className="text-xs text-gray-500 mt-1">No open access PDF found. Try institutional access or purchase.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {!searchQuery && (
                                <div className="text-center py-12 text-gray-500 text-sm">
                                    Type to search across connected databases...
                                </div>
                            )}
                        </div>

                        {searchQuery && (
                            <div className="p-4 border-t border-white/10 bg-green-500/10 flex items-center gap-3">
                                <CheckCircle2 className="text-green-500" />
                                <div>
                                    <div className="text-sm font-bold text-green-400">Abruf abgeschlossen!</div>
                                    <div className="text-xs text-green-500/70">2 von 54 PDFs erfolgreich gefunden (3.7%)</div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
