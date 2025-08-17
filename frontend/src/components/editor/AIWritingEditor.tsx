import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// AI写作提示验证模式
const aiPromptSchema = z.object({
  prompt: z.string()
    .min(10, '提示至少10个字符')
    .max(500, '提示最多500个字符'),
  writingStyle: z.enum(['formal', 'casual', 'creative', 'academic']),
  wordCount: z.number().min(50).max(2000),
});

type AIPromptData = z.infer<typeof aiPromptSchema>;

// 写作风格选项
const writingStyles = [
  { value: 'formal', label: '正式', description: '商务、学术等正式场合' },
  { value: 'casual', label: '轻松', description: '日常交流、社交媒体' },
  { value: 'creative', label: '创意', description: '文学创作、故事写作' },
  { value: 'academic', label: '学术', description: '论文、研究报告' },
];

// 编辑器状态类型
interface EditorState {
  content: string;
  isEditing: boolean;
  isGenerating: boolean;
  wordCount: number;
  lastSaved: Date | null;
}

// AI写作编辑器属性
interface AIWritingEditorProps {
  initialContent?: string;
  onSave?: (content: string) => Promise<void>;
  onGenerate?: (prompt: AIPromptData) => Promise<string>;
  autoSave?: boolean;
  autoSaveInterval?: number; // 毫秒
}

export const AIWritingEditor: React.FC<AIWritingEditorProps> = ({
  initialContent = '',
  onSave,
  onGenerate,
  autoSave = true,
  autoSaveInterval = 30000, // 30秒
}) => {
  // 编辑器状态
  const [editorState, setEditorState] = useState<EditorState>({
    content: initialContent,
    isEditing: false,
    isGenerating: false,
    wordCount: initialContent.split(/\s+/).filter(word => word.length > 0).length,
    lastSaved: null,
  });

  // AI提示表单
  const [showAIPrompt, setShowAIPrompt] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string>('');

  // 引用
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);

  // 表单配置
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<AIPromptData>({
    resolver: zodResolver(aiPromptSchema),
    defaultValues: {
      writingStyle: 'formal',
      wordCount: 300,
    },
  });

  // 计算字数
  const calculateWordCount = useCallback((text: string): number => {
    return text.split(/\s+/).filter(word => word.length > 0).length;
  }, []);

  // 处理内容变化
  const handleContentChange = useCallback((event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = event.target.value;
    const newWordCount = calculateWordCount(newContent);

    setEditorState(prev => ({
      ...prev,
      content: newContent,
      isEditing: true,
      wordCount: newWordCount,
    }));
  }, [calculateWordCount]);

  // 保存内容
  const handleSave = useCallback(async () => {
    if (!onSave) return;

    try {
      await onSave(editorState.content);
      setEditorState(prev => ({
        ...prev,
        isEditing: false,
        lastSaved: new Date(),
      }));
    } catch (error) {
      console.error('保存失败:', error);
      // 这里可以添加错误提示UI
    }
  }, [editorState.content, onSave]);

  // 自动保存
  useEffect(() => {
    if (!autoSave || !onSave) return;

    if (editorState.isEditing) {
      autoSaveTimerRef.current = setTimeout(() => {
        handleSave();
      }, autoSaveInterval);
    }

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [editorState.isEditing, autoSave, onSave, autoSaveInterval, handleSave]);

  // 处理AI生成
  const handleAIGenerate = useCallback(async (data: AIPromptData) => {
    if (!onGenerate) return;

    try {
      setEditorState(prev => ({ ...prev, isGenerating: true }));
      setAiError('');

      const generatedContent = await onGenerate(data);

      setEditorState(prev => ({
        ...prev,
        content: generatedContent,
        wordCount: calculateWordCount(generatedContent),
        isGenerating: false,
      }));

      setShowAIPrompt(false);
      reset();
    } catch (error) {
      setAiError(error instanceof Error ? error.message : 'AI生成失败，请重试');
      setEditorState(prev => ({ ...prev, isGenerating: false }));
    }
  }, [onGenerate, calculateWordCount, reset]);

  // 键盘快捷键处理
  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey) {
      switch (event.key) {
        case 's':
          event.preventDefault();
          handleSave();
          break;
        case 'Enter':
          event.preventDefault();
          setShowAIPrompt(true);
          break;
      }
    }
  }, [handleSave]);

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      {/* 编辑器头部 */}
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-200">
        <div className="flex items-center space-x-4">
          <h2 className="text-xl font-semibold text-gray-900">AI写作助手</h2>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <span>字数: {editorState.wordCount}</span>
            {editorState.lastSaved && (
              <span>• 最后保存: {editorState.lastSaved.toLocaleTimeString()}</span>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowAIPrompt(true)}
            disabled={editorState.isGenerating}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {editorState.isGenerating ? '生成中...' : 'AI辅助'}
          </button>

          {onSave && (
            <button
              onClick={handleSave}
              disabled={!editorState.isEditing || editorState.isGenerating}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              保存
            </button>
          )}
        </div>
      </div>

      {/* 主编辑器 */}
      <div className="mb-4">
        <textarea
          ref={textareaRef}
          value={editorState.content}
          onChange={handleContentChange}
          onKeyDown={handleKeyDown}
          placeholder="开始你的写作之旅... (Ctrl+S 保存, Ctrl+Enter AI辅助)"
          className="w-full h-96 p-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
          disabled={editorState.isGenerating}
        />
      </div>

      {/* AI提示对话框 */}
      {showAIPrompt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">AI写作辅助</h3>
              <button
                onClick={() => {
                  setShowAIPrompt(false);
                  setAiError('');
                  reset();
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit(handleAIGenerate)} className="space-y-4">
              {/* 写作提示 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  写作提示
                </label>
                <textarea
                  {...register('prompt')}
                  rows={3}
                  className={`w-full p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.prompt ? 'border-red-300' : 'border-gray-300'
                    }`}
                  placeholder="描述你想要写的内容..."
                />
                {errors.prompt && (
                  <p className="mt-1 text-sm text-red-600">{errors.prompt.message}</p>
                )}
              </div>

              {/* 写作风格 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  写作风格
                </label>
                <select
                  {...register('writingStyle')}
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {writingStyles.map(style => (
                    <option key={style.value} value={style.value}>
                      {style.label} - {style.description}
                    </option>
                  ))}
                </select>
              </div>

              {/* 字数要求 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  字数要求
                </label>
                <input
                  {...register('wordCount', { valueAsNumber: true })}
                  type="number"
                  min="50"
                  max="2000"
                  className={`w-full p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.wordCount ? 'border-red-300' : 'border-gray-300'
                    }`}
                />
                {errors.wordCount && (
                  <p className="mt-1 text-sm text-red-600">{errors.wordCount.message}</p>
                )}
              </div>

              {/* 错误提示 */}
              {aiError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-600">{aiError}</p>
                </div>
              )}

              {/* 操作按钮 */}
              <div className="flex justify-end space-x-2 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAIPrompt(false);
                    setAiError('');
                    reset();
                  }}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={editorState.isGenerating}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {editorState.isGenerating ? '生成中...' : '开始生成'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 快捷键提示 */}
      <div className="text-xs text-gray-500 mt-2">
        快捷键: Ctrl+S 保存 | Ctrl+Enter AI辅助
      </div>
    </div>
  );
};
