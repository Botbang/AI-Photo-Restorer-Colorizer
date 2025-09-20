import React, { useState, useCallback, useMemo } from 'react';
import { ProcessedImageResult, Theme } from '../types';
import { processImageWithGemini } from '../services/geminiService';
import { UploadIcon, DownloadIcon, ZipIcon, SparklesIcon, XCircleIcon } from './icons';
import ImageComparator from './ImageComparator';

interface ImageProcessorProps {
  theme: Theme;
}

const ImageProcessor: React.FC<ImageProcessorProps> = ({ theme }) => {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [results, setResults] = useState<ProcessedImageResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const neumorphicStyles = useMemo(() => ({
    light: {
      card: 'bg-slate-200 shadow-[5px_5px_10px_#a8b2c5,_-5px_-5px_10px_#ffffff]',
      pressed: 'shadow-inner-[5px_5px_10px_#a8b2c5,_-5px_-5px_10px_#ffffff]',
      button: 'bg-slate-200 shadow-[5px_5px_10px_#a8b2c5,_-5px_-5px_10px_#ffffff] active:shadow-inner-[5px_5px_10px_#a8b2c5,_-5px_-5px_10px_#ffffff]',
      buttonPrimary: 'bg-indigo-500 text-white shadow-[5px_5px_10px_#a8b2c5,_-5px_-5px_10px_#ffffff] hover:bg-indigo-600',
    },
    dark: {
      card: 'bg-slate-800 shadow-[5px_5px_10px_#1e293b,_-5px_-5px_10px_#475569]',
      pressed: 'shadow-inner-[5px_5px_10px_#1e293b,_-5px_-5px_10px_#475569]',
      button: 'bg-slate-800 shadow-[5px_5px_10px_#1e293b,_-5px_-5px_10px_#475569] active:shadow-inner-[5px_5px_10px_#1e293b,_-5px_-5px_10px_#475569]',
      buttonPrimary: 'bg-indigo-600 text-white shadow-[5px_5px_10px_#1e293b,_-5px_-5px_10px_#475569] hover:bg-indigo-700',
    }
  }), []);
  
  const currentStyles = neumorphicStyles[theme];

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const selectedFiles = Array.from(event.target.files);
      setFiles(selectedFiles);
      const newPreviews = selectedFiles.map(file => URL.createObjectURL(file));
      setPreviews(newPreviews);
      setResults([]);
      setError(null);
    }
  };

  const handleProcessImages = useCallback(async () => {
    if (files.length === 0) return;
    setIsLoading(true);
    setError(null);
    setResults([]);

    const promises = files.map(async (file, index) => {
      try {
        const processedSrc = await processImageWithGemini(file);
        return {
          originalSrc: previews[index],
          processedSrc,
          fileName: `restored-${file.name}`,
          status: 'success' as const,
        };
      } catch (e) {
        console.error(`Failed to process ${file.name}:`, e);
        return {
          originalSrc: previews[index],
          processedSrc: '',
          fileName: file.name,
          status: 'failed' as const,
        };
      }
    });

    const settledResults = await Promise.allSettled(promises);
    const finalResults: ProcessedImageResult[] = [];
    
    // Maintain original order
    for (let i = 0; i < files.length; i++) {
        const originalFile = files[i];
        const correspondingResult = settledResults.find(res => 
            res.status === 'fulfilled' && res.value.fileName === `restored-${originalFile.name}`
        );

        if (correspondingResult && correspondingResult.status === 'fulfilled') {
            finalResults.push(correspondingResult.value);
        } else {
            finalResults.push({
                originalSrc: previews[i],
                processedSrc: '',
                fileName: originalFile.name,
                status: 'failed' as const,
            });
        }
    }
    
    setResults(finalResults);
    setIsLoading(false);
  }, [files, previews]);

  const handleDownloadAll = useCallback(async () => {
    const zip = new window.JSZip();
    const successfulResults = results.filter(r => r.status === 'success');

    successfulResults.forEach(result => {
      const base64Data = result.processedSrc.split(',')[1];
      zip.file(result.fileName, base64Data, { base64: true });
    });

    const blob = await zip.generateAsync({ type: 'blob' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'restored-photos.zip';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [results]);

  return (
    <div className="w-full max-w-5xl">
      <div className={`p-6 sm:p-8 rounded-3xl ${currentStyles.card}`}>
        <div className="flex flex-col items-center">
          <input
            type="file"
            id="file-upload"
            multiple
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            aria-label="File uploader"
          />
          <label
            htmlFor="file-upload"
            className={`w-full cursor-pointer rounded-2xl p-8 sm:p-12 border-2 border-dashed transition-all duration-300 ${currentStyles.pressed} ${theme === 'light' ? 'border-slate-400 hover:border-indigo-500' : 'border-slate-600 hover:border-indigo-500'}`}
          >
            <div className="flex flex-col items-center justify-center space-y-4">
              <UploadIcon className={`w-12 h-12 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`} />
              <p className="font-semibold">Click to browse or drag & drop your photos</p>
              <p className="text-sm">Supports multiple JPG, PNG, WEBP files</p>
            </div>
          </label>
        </div>

        {previews.length > 0 && !isLoading && (
          <div className="mt-8">
            <h3 className="text-xl font-semibold mb-4">Selected Photos ({previews.length})</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {previews.map((src, index) => (
                <div key={index} className={`rounded-xl overflow-hidden ${currentStyles.pressed} p-1`}>
                   <img src={src} alt={`preview ${index}`} className="w-full h-full object-cover rounded-lg" />
                </div>
              ))}
            </div>
          </div>
        )}
        
        {files.length > 0 && (
          <div className="mt-8 text-center">
            <button
              onClick={handleProcessImages}
              disabled={isLoading}
              className={`inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full font-bold text-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed ${currentStyles.buttonPrimary}`}
            >
              {isLoading ? (
                <>
                  <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                  Processing...
                </>
              ) : (
                <>
                  <SparklesIcon className="w-6 h-6" />
                  Restore & Colorize Photos
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {isLoading && (
        <div className="mt-12 text-center">
          <p className="text-lg animate-pulse">AI is working its magic... this may take a moment.</p>
        </div>
      )}

      {error && <div className="mt-8 text-red-500 text-center font-semibold">{error}</div>}

      {results.length > 0 && !isLoading && (
        <div className="mt-12">
          <div className="flex flex-col sm:flex-row justify-between items-center mb-8">
            <h2 className="text-3xl font-bold mb-4 sm:mb-0">Processing Complete</h2>
            <button 
             onClick={handleDownloadAll}
             className={`inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all duration-300 ${currentStyles.button}`}
            >
              <ZipIcon className="w-5 h-5" />
              Download All as ZIP
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {results.map((result, index) => (
              <div key={index} className={`rounded-3xl p-4 sm:p-6 ${currentStyles.card}`}>
                <h3 className="font-bold mb-4 truncate text-sm sm:text-base">{result.fileName}</h3>
                {result.status === 'success' ? (
                  <>
                    <div className="relative mb-4">
                      <ImageComparator 
                        originalSrc={result.originalSrc} 
                        processedSrc={result.processedSrc} 
                      />
                       <div className="absolute top-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded-full font-semibold pointer-events-none">Original</div>
                       <div className="absolute top-2 right-2 bg-indigo-500/80 text-white text-xs px-2 py-1 rounded-full font-semibold pointer-events-none">Restored</div>
                    </div>
                    <a
                      href={result.processedSrc}
                      download={result.fileName}
                      className={`mt-4 w-full flex items-center justify-center gap-2 py-2 rounded-full font-semibold transition-all duration-300 ${currentStyles.button}`}
                    >
                      <DownloadIcon className="w-5 h-5" />
                      Download
                    </a>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full p-8 text-center text-red-500">
                      <XCircleIcon className="w-12 h-12 mb-2"/>
                      <p className="font-semibold">Processing Failed</p>
                      <p className="text-sm">Could not process this image.</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageProcessor;
