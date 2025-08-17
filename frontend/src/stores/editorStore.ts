import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { z } from 'zod';

// 文档信息验证模式
const documentSchema = z.object({
  id: z.string(),
  title: z.string().min(1, '标题不能为空'),
  content: z.string(),
  wordCount: z.number().min(0),
  createdAt: z.string(),
  updatedAt: z.string(),
  lastSaved: z.string().optional(),
  isDirty: z.boolean(),
});

// 历史记录项验证模式
const historyItemSchema = z.object({
  id: z.string(),
  content: z.string(),
  timestamp: z.string(),
  wordCount: z.number(),
});

// 文档信息类型
type Document = z.infer<typeof documentSchema>;

// 历史记录项类型
type HistoryItem = z.infer<typeof historyItemSchema>;

// 编辑器状态类型
interface EditorState {
  currentDocument: Document | null;
  documents: Document[];
  history: HistoryItem[];
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  autoSaveEnabled: boolean;
  autoSaveInterval: number; // 毫秒
}

// 编辑器操作类型
interface EditorActions {
  // 设置当前文档
  setCurrentDocument: (document: Document | null) => void;

  // 更新文档内容
  updateDocumentContent: (content: string) => void;

  // 更新文档标题
  updateDocumentTitle: (title: string) => void;

  // 创建新文档
  createDocument: (title?: string) => void;

  // 保存文档
  saveDocument: () => Promise<void>;

  // 加载文档
  loadDocument: (documentId: string) => void;

  // 删除文档
  deleteDocument: (documentId: string) => void;

  // 添加历史记录
  addHistoryItem: (content: string) => void;

  // 撤销到历史记录
  undoToHistory: (historyId: string) => void;

  // 清空历史记录
  clearHistory: () => void;

  // 设置加载状态
  setLoading: (loading: boolean) => void;

  // 设置保存状态
  setSaving: (saving: boolean) => void;

  // 设置错误信息
  setError: (error: string | null) => void;

  // 切换自动保存
  toggleAutoSave: () => void;

  // 设置自动保存间隔
  setAutoSaveInterval: (interval: number) => void;

  // 计算字数
  calculateWordCount: (content: string) => number;

  // 检查文档是否有未保存的更改
  hasUnsavedChanges: () => boolean;
}

// 编辑器Store类型
type EditorStore = EditorState & EditorActions;

// 创建编辑器Store
export const useEditorStore = create<EditorStore>()(
  persist(
    (set, get) => ({
      // 初始状态
      currentDocument: null,
      documents: [],
      history: [],
      isLoading: false,
      isSaving: false,
      error: null,
      autoSaveEnabled: true,
      autoSaveInterval: 30000, // 30秒

      // 设置当前文档
      setCurrentDocument: (document: Document | null) => {
        try {
          if (document) {
            documentSchema.parse(document);
          }

          set({ currentDocument: document });
        } catch (error) {
          console.error('设置当前文档失败:', error);
          set({ error: '文档格式错误' });
        }
      },

      // 更新文档内容
      updateDocumentContent: (content: string) => {
        const currentDoc = get().currentDocument;
        if (!currentDoc) {
          set({ error: '没有当前文档' });
          return;
        }

        try {
          const wordCount = get().calculateWordCount(content);
          const updatedDoc: Document = {
            ...currentDoc,
            content,
            wordCount,
            updatedAt: new Date().toISOString(),
            isDirty: true,
          };

          documentSchema.parse(updatedDoc);

          set({
            currentDocument: updatedDoc,
            error: null,
          });

          // 添加到历史记录
          get().addHistoryItem(content);
        } catch (error) {
          console.error('更新文档内容失败:', error);
          set({ error: '更新文档失败' });
        }
      },

      // 更新文档标题
      updateDocumentTitle: (title: string) => {
        const currentDoc = get().currentDocument;
        if (!currentDoc) {
          set({ error: '没有当前文档' });
          return;
        }

        try {
          const updatedDoc: Document = {
            ...currentDoc,
            title,
            updatedAt: new Date().toISOString(),
            isDirty: true,
          };

          documentSchema.parse(updatedDoc);

          set({
            currentDocument: updatedDoc,
            error: null,
          });
        } catch (error) {
          console.error('更新文档标题失败:', error);
          set({ error: '更新标题失败' });
        }
      },

      // 创建新文档
      createDocument: (title: string = '新文档') => {
        try {
          const newDoc: Document = {
            id: `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            title,
            content: '',
            wordCount: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            isDirty: false,
          };

          documentSchema.parse(newDoc);

          set(state => ({
            currentDocument: newDoc,
            documents: [...state.documents, newDoc],
            history: [],
            error: null,
          }));
        } catch (error) {
          console.error('创建文档失败:', error);
          set({ error: '创建文档失败' });
        }
      },

      // 保存文档
      saveDocument: async () => {
        const currentDoc = get().currentDocument;
        if (!currentDoc) {
          set({ error: '没有当前文档' });
          return;
        }

        try {
          set({ isSaving: true, error: null });

          const savedDoc: Document = {
            ...currentDoc,
            lastSaved: new Date().toISOString(),
            isDirty: false,
          };

          documentSchema.parse(savedDoc);

          set(state => ({
            currentDocument: savedDoc,
            documents: state.documents.map(doc =>
              doc.id === savedDoc.id ? savedDoc : doc
            ),
            isSaving: false,
          }));
        } catch (error) {
          console.error('保存文档失败:', error);
          set({
            error: '保存文档失败',
            isSaving: false
          });
        }
      },

      // 加载文档
      loadDocument: (documentId: string) => {
        const documents = get().documents;
        const document = documents.find(doc => doc.id === documentId);

        if (!document) {
          set({ error: '文档不存在' });
          return;
        }

        try {
          documentSchema.parse(document);

          set({
            currentDocument: document,
            history: [],
            error: null,
          });
        } catch (error) {
          console.error('加载文档失败:', error);
          set({ error: '文档格式错误' });
        }
      },

      // 删除文档
      deleteDocument: (documentId: string) => {
        try {
          set(state => {
            const updatedDocuments = state.documents.filter(doc => doc.id !== documentId);
            const newCurrentDoc = state.currentDocument?.id === documentId
              ? (updatedDocuments[0] || null)
              : state.currentDocument;

            return {
              documents: updatedDocuments,
              currentDocument: newCurrentDoc,
              history: state.currentDocument?.id === documentId ? [] : state.history,
              error: null,
            };
          });
        } catch (error) {
          console.error('删除文档失败:', error);
          set({ error: '删除文档失败' });
        }
      },

      // 添加历史记录
      addHistoryItem: (content: string) => {
        try {
          const historyItem: HistoryItem = {
            id: `hist_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            content,
            timestamp: new Date().toISOString(),
            wordCount: get().calculateWordCount(content),
          };

          historyItemSchema.parse(historyItem);

          set(state => ({
            history: [...state.history, historyItem].slice(-50), // 保留最近50条记录
          }));
        } catch (error) {
          console.error('添加历史记录失败:', error);
        }
      },

      // 撤销到历史记录
      undoToHistory: (historyId: string) => {
        const history = get().history;
        const historyItem = history.find(item => item.id === historyId);

        if (!historyItem) {
          set({ error: '历史记录不存在' });
          return;
        }

        try {
          historyItemSchema.parse(historyItem);

          get().updateDocumentContent(historyItem.content);
        } catch (error) {
          console.error('撤销到历史记录失败:', error);
          set({ error: '撤销失败' });
        }
      },

      // 清空历史记录
      clearHistory: () => {
        set({ history: [] });
      },

      // 设置加载状态
      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      // 设置保存状态
      setSaving: (saving: boolean) => {
        set({ isSaving: saving });
      },

      // 设置错误信息
      setError: (error: string | null) => {
        set({ error });
      },

      // 切换自动保存
      toggleAutoSave: () => {
        set(state => ({ autoSaveEnabled: !state.autoSaveEnabled }));
      },

      // 设置自动保存间隔
      setAutoSaveInterval: (interval: number) => {
        if (interval < 5000) interval = 5000; // 最小5秒
        if (interval > 300000) interval = 300000; // 最大5分钟

        set({ autoSaveInterval: interval });
      },

      // 计算字数
      calculateWordCount: (content: string): number => {
        return content.split(/\s+/).filter(word => word.length > 0).length;
      },

      // 检查文档是否有未保存的更改
      hasUnsavedChanges: (): boolean => {
        const currentDoc = get().currentDocument;
        return currentDoc?.isDirty || false;
      },
    }),
    {
      name: 'editor-storage',
      partialize: (state) => ({
        // 只持久化文档列表和设置，不持久化当前文档和历史记录
        documents: state.documents,
        autoSaveEnabled: state.autoSaveEnabled,
        autoSaveInterval: state.autoSaveInterval,
      }),
    }
  )
);
