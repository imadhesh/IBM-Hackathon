import React, { useState, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist/build/pdf.min.mjs';
import { UploadIcon } from './icons/UploadIcon';
import { FileIcon } from './icons/FileIcon';
import { XCircleIcon } from './icons/XCircleIcon';

pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/pdf.worker.min.mjs';

interface StudyContextProviderProps {
  context: string;
  setContext: (context: string) => void;
}

export const StudyContextProvider: React.FC<StudyContextProviderProps> = ({ context, setContext }) => {
  const [fileName, setFileName] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const parseFile = useCallback(async (file: File) => {
    setIsParsing(true);
    setParseError(null);
    setFileName(file.name);
    setContext('');

    try {
      let textContent = '';
      if (file.type === 'application/pdf') {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
        const numPages = pdf.numPages;
        for (let i = 1; i <= numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          textContent += content.items.map(item => 'str' in item ? item.str : '').join(' ') + '\n\n';
        }
      } else if (file.type === 'text/plain' || file.type === 'text/markdown') {
        textContent = await file.text();
      } else {
        throw new Error(`Unsupported file. Please upload a PDF, TXT, or MD file.`);
      }
      setContext(textContent);
    } catch (err) {
      console.error("File parsing error:", err);
      const message = err instanceof Error ? err.message : 'Failed to parse the file.';
      setParseError(message.includes('Invalid PDF structure') ? 'This PDF appears to be corrupted or invalid.' : message);
      setFileName(null);
    } finally {
      setIsParsing(false);
    }
  }, [setContext]);


  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      parseFile(file);
    }
  }, [parseFile]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const input = document.getElementById('file-upload') as HTMLInputElement;
      if (input) input.value = '';
      parseFile(file);
    }
  }, [parseFile]);
  
  const handleClear = useCallback(() => {
    setContext('');
    setFileName(null);
    setParseError(null);
    const input = document.getElementById('file-upload') as HTMLInputElement;
    if (input) {
      input.value = '';
    }
  }, [setContext]);

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg border border-slate-200 dark:border-gray-700 shadow-sm flex flex-col h-full">
      {fileName || isParsing ? (
        <>
          <div className="p-4 border-b border-slate-200 dark:border-gray-700 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 overflow-hidden">
                <FileIcon className="w-6 h-6 text-slate-500 dark:text-slate-400 flex-shrink-0" />
                <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 truncate" title={fileName || 'Processing...'}>
                    {isParsing ? 'Processing...' : fileName}
                </h2>
            </div>
            {!isParsing && (
              <button 
                  onClick={handleClear} 
                  className="flex items-center gap-2 text-sm font-semibold text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 transition-colors py-1 px-3 rounded-md bg-purple-50 dark:bg-purple-900/50 hover:bg-purple-100 dark:hover:bg-purple-900"
                  aria-label="Upload a new file"
              >
                  <XCircleIcon className="w-5 h-5" />
                  <span className="hidden sm:inline">Upload New File</span>
              </button>
            )}
          </div>
          <div className="p-4 flex-grow relative bg-slate-50/50 dark:bg-gray-950 rounded-b-lg">
            {isParsing && (
                 <div className="absolute inset-0 bg-white/80 dark:bg-gray-900/80 flex items-center justify-center z-10 rounded-b-lg">
                    <div className="text-center">
                        <svg className="animate-spin h-8 w-8 text-purple-600 dark:text-purple-400 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <p className="mt-2 text-slate-600 dark:text-slate-300">Extracting text...</p>
                    </div>
                 </div>
            )}
            <textarea
              value={context}
              readOnly
              placeholder="Extracted text will appear here..."
              className="w-full h-full min-h-[300px] lg:min-h-[60vh] bg-transparent text-slate-600 dark:text-slate-300 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-0 focus:outline-none resize-none"
            />
          </div>
        </>
      ) : (
        <div className="p-4 h-full flex flex-col">
            <div className="p-4 border-b border-slate-200 dark:border-gray-700 flex items-center gap-3 -mx-4 -mt-4 mb-4">
                <UploadIcon className="w-6 h-6 text-slate-500 dark:text-slate-400" />
                <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200">Upload Study Material</h2>
            </div>
            <div 
                className={`flex-grow flex flex-col items-center justify-center text-center p-6 border-2 border-dashed rounded-md transition-all duration-200 ease-in-out ${isDragging ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20 scale-[1.02]' : 'border-slate-300 dark:border-gray-700 hover:border-slate-400 dark:hover:border-gray-600'}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
              <UploadIcon className={`w-12 h-12 text-slate-400 dark:text-slate-500 mb-4 transition-transform duration-200 ${isDragging ? 'scale-110' : ''}`} />
              {isDragging ? (
                <p className="text-lg font-semibold text-purple-600 dark:text-purple-400">Drop your file to start!</p>
              ) : (
                <>
                  <label htmlFor="file-upload" className="font-semibold text-purple-600 dark:text-purple-400 cursor-pointer hover:underline">
                    Choose a file
                    <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept=".pdf,.txt,.md" />
                  </label>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">or drag and drop</p>
                </>
              )}
              <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">Supported formats: PDF, TXT, MD</p>
              {parseError && <p className="text-red-500 text-sm mt-2">{parseError}</p>}
            </div>
        </div>
      )}
    </div>
  );
};