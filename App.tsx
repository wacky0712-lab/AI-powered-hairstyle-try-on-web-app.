
import React, { useState, useEffect } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { CameraCapture } from './components/CameraCapture';
import { Button } from './components/Button';
import { generateHairstyle } from './services/geminiService';
import { AppState } from './types';

export default function App() {
  const [state, setState] = useState<AppState>({
    step: 0, // 0: Intro/Key, 1: Inputs, 2: Result
    userImage: null,
    hairImage: null,
    resultImage: null,
    isGenerating: false,
    error: null,
    apiKeySelected: false
  });

  const [showCamera, setShowCamera] = useState(false);

  // Check for API Key on mount
  useEffect(() => {
    const checkApiKey = async () => {
      try {
        if (window.aistudio && window.aistudio.hasSelectedApiKey) {
          const hasKey = await window.aistudio.hasSelectedApiKey();
          if (hasKey) {
            setState(s => ({ ...s, apiKeySelected: true, step: 1 }));
          }
        }
      } catch (e) {
        console.error("Error checking API key:", e);
      }
    };
    checkApiKey();
  }, []);

  const handleApiKeySelection = async () => {
    try {
      if (window.aistudio && window.aistudio.openSelectKey) {
        await window.aistudio.openSelectKey();
        // Assume success if no error thrown (race condition handled by assuming success)
        setState(s => ({ ...s, apiKeySelected: true, step: 1 }));
      } else {
        setState(s => ({ ...s, error: "AI Studio API를 사용할 수 없는 환경입니다." }));
      }
    } catch (e) {
      console.error("API Key selection failed", e);
      setState(s => ({ ...s, error: "API 키 선택에 실패했습니다. 다시 시도해주세요." }));
    }
  };

  const handleUserImage = (base64: string) => {
    setState(s => ({ ...s, userImage: base64, error: null }));
  };

  const handleHairImage = (base64: string) => {
    setState(s => ({ ...s, hairImage: base64, error: null }));
  };

  const handleGenerate = async () => {
    if (!state.userImage || !state.hairImage) return;

    setState(s => ({ ...s, isGenerating: true, error: null }));

    try {
      const result = await generateHairstyle(state.userImage, state.hairImage);
      setState(s => ({ ...s, resultImage: result, isGenerating: false, step: 2 }));
    } catch (error) {
      console.error(error);
      setState(s => ({ 
        ...s, 
        isGenerating: false, 
        error: "이미지 생성 중 오류가 발생했습니다. API 키나 이미지를 확인해주세요." 
      }));
    }
  };

  const handleReset = () => {
    setState(s => ({
      ...s,
      step: 1,
      resultImage: null,
      error: null
    }));
  };

  const downloadImage = () => {
    if (state.resultImage) {
      const link = document.createElement('a');
      link.href = state.resultImage;
      link.download = `hairstyle-ai-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const shareImage = async () => {
    if (state.resultImage && navigator.share) {
      try {
        const blob = await (await fetch(state.resultImage)).blob();
        const file = new File([blob], "hairstyle.png", { type: "image/png" });
        await navigator.share({
          title: '나의 새로운 헤어스타일',
          text: 'AI로 만든 내 새로운 헤어스타일을 확인해보세요!',
          files: [file]
        });
      } catch (error) {
        console.log("Sharing failed", error);
      }
    } else {
      alert("이 브라우저에서는 공유 기능을 지원하지 않습니다.");
    }
  };

  // Render Logic
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-gray-800 font-sans selection:bg-indigo-100 selection:text-indigo-700">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-indigo-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-200">
              <i className="fas fa-cut"></i>
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
              HairStyle AI Studio
            </h1>
          </div>
          {state.step > 0 && (
             <div className="text-xs font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
               Powered by Gemini Pro
             </div>
          )}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Error Message */}
        {state.error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-700 rounded-xl flex items-center animate-pulse">
            <i className="fas fa-exclamation-circle mr-3 text-xl"></i>
            {state.error}
          </div>
        )}

        {/* Step 0: API Key Selection */}
        {state.step === 0 && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-8 animate-fade-in">
            <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mb-4">
              <i className="fas fa-magic text-4xl text-indigo-600"></i>
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">AI 헤어스타일 시뮬레이션</h2>
              <p className="text-gray-500 max-w-md mx-auto leading-relaxed">
                고해상도 이미지 처리를 위해 Google Gemini Nano Banana Pro 모델을 사용합니다. 
                계속하려면 API 키를 선택해주세요.
              </p>
              <p className="text-sm text-gray-400 mt-2">
                <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="underline hover:text-indigo-500">
                  API 과금 정책 확인하기
                </a>
              </p>
            </div>
            <Button onClick={handleApiKeySelection} className="w-full max-w-xs text-lg shadow-xl shadow-indigo-200">
              시작하기 (API 키 선택)
            </Button>
          </div>
        )}

        {/* Step 1: Uploads */}
        {state.step === 1 && (
          <div className="space-y-8 animate-fade-in-up">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900">사진을 업로드해주세요</h2>
              <p className="text-gray-500 mt-2">본인의 사진과 원하는 헤어스타일 사진이 필요합니다.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* User Photo */}
              <div className="space-y-4">
                <div className="flex justify-between items-center px-2">
                  <span className="font-semibold text-gray-700">1. 내 사진</span>
                  <button 
                    onClick={() => setShowCamera(true)}
                    className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center"
                  >
                    <i className="fas fa-camera mr-1"></i> 촬영하기
                  </button>
                </div>
                <ImageUploader 
                  image={state.userImage} 
                  onImageUpload={handleUserImage}
                  label="내 얼굴 사진"
                  description="정면이 잘 나온 사진을 올려주세요"
                  active={true}
                />
              </div>

              {/* Hair Photo */}
              <div className="space-y-4">
                <div className="px-2">
                  <span className="font-semibold text-gray-700">2. 워너비 헤어스타일</span>
                </div>
                <ImageUploader 
                  image={state.hairImage} 
                  onImageUpload={handleHairImage}
                  label="헤어스타일 사진"
                  description="원하는 머리 모양이 선명한 사진"
                  active={true}
                />
              </div>
            </div>

            <div className="pt-8 flex flex-col items-center">
              <Button 
                onClick={handleGenerate}
                disabled={!state.userImage || !state.hairImage}
                isLoading={state.isGenerating}
                className="w-full max-w-sm text-lg h-14"
                icon={<i className="fas fa-wand-magic-sparkles"></i>}
              >
                헤어스타일 합성하기
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Result */}
        {state.step === 2 && state.resultImage && (
          <div className="flex flex-col items-center animate-fade-in w-full">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900">변신 완료! ✨</h2>
              <p className="text-gray-500 mt-2">새로운 스타일을 확인해보세요.</p>
            </div>

            {/* Reverted to square aspect ratio */}
            <div className="relative w-full max-w-md aspect-square bg-white rounded-3xl shadow-2xl overflow-hidden p-2 border border-gray-100">
               <img 
                src={state.resultImage} 
                alt="Generated Hairstyle" 
                className="w-full h-full object-contain rounded-2xl bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 mt-8 w-full max-w-md">
              <Button onClick={downloadImage} variant="secondary" icon={<i className="fas fa-download"></i>}>
                저장하기
              </Button>
              <Button onClick={shareImage} variant="primary" icon={<i className="fas fa-share-alt"></i>}>
                공유하기
              </Button>
            </div>

            <button 
              onClick={handleReset}
              className="mt-8 text-gray-500 hover:text-gray-800 underline text-sm"
            >
              다른 사진으로 다시 시도하기
            </button>
          </div>
        )}

        {/* Camera Modal */}
        {showCamera && (
          <CameraCapture 
            onCapture={(img) => {
              handleUserImage(img);
              setShowCamera(false);
            }}
            onClose={() => setShowCamera(false)}
          />
        )}

      </main>
    </div>
  );
}
