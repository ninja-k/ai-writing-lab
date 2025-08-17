import React from 'react';
import { render, RenderOptions } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// 测试数据工厂
export const createMockUser = (overrides: Partial<any> = {}): any => ({
  id: 1,
  username: 'testuser',
  email: 'test@example.com',
  isActive: true,
  isVerified: true,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  lastLogin: '2024-01-01T00:00:00Z',
  ...overrides,
});

export const createMockToken = (overrides: Partial<any> = {}): any => ({
  accessToken: 'mock.jwt.token',
  tokenType: 'bearer',
  expiresIn: 3600,
  ...overrides,
});

export const createMockDocument = (overrides: Partial<any> = {}): any => ({
  id: 'doc_123',
  title: '测试文档',
  content: '这是测试内容',
  wordCount: 10,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  isDirty: false,
  ...overrides,
});

// 测试数据常量
export const TEST_DATA = {
  VALID_EMAIL: 'test@example.com',
  INVALID_EMAIL: 'invalid-email',
  VALID_PASSWORD: 'Password123',
  SHORT_PASSWORD: '123',
  LONG_PASSWORD: 'VeryLongPassword123!@#',
  VALID_USERNAME: 'testuser',
  INVALID_USERNAME: 'a', // 太短
  LONG_USERNAME: 'verylongusername123456789', // 太长
} as const;

// 测试工具函数
export const createTestProps = <T>(props: Partial<T> = {}): T => ({
  ...props,
} as T);

export const waitForElementToBeRemoved = (element: Element) =>
  new Promise(resolve => {
    const observer = new MutationObserver(() => {
      if (!document.contains(element)) {
        observer.disconnect();
        resolve(undefined);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  });

// 自定义渲染器
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  wrapper?: React.ComponentType<{ children: React.ReactNode }>;
}

export const customRender = (
  ui: React.ReactElement,
  options: CustomRenderOptions = {}
) => {
  const { wrapper: Wrapper, ...renderOptions } = options;

  const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
    if (Wrapper) {
      return <Wrapper>{ children } </Wrapper>;
    }
    return <>{ children } </>;
  };

  return {
    user: userEvent.setup(),
    ...render(ui, { wrapper: AllTheProviders, ...renderOptions }),
  };
};

// Mock API响应
export const mockAPIResponses = {
  success: {
    status: 200,
    data: { success: true },
  },
  error: {
    status: 400,
    data: { error: 'Bad Request' },
  },
  serverError: {
    status: 500,
    data: { error: 'Internal Server Error' },
  },
  unauthorized: {
    status: 401,
    data: { error: 'Unauthorized' },
  },
  notFound: {
    status: 404,
    data: { error: 'Not Found' },
  },
};

// Mock函数工厂
export const createMockFunction = <T = any>(returnValue?: T) => {
  const mockFn = jest.fn();
  if (returnValue !== undefined) {
    mockFn.mockReturnValue(returnValue);
  }
  return mockFn;
};

export const createAsyncMockFunction = <T = any>(returnValue?: T, delay = 100) => {
  const mockFn = jest.fn();
  if (returnValue !== undefined) {
    mockFn.mockImplementation(() =>
      new Promise(resolve => setTimeout(() => resolve(returnValue), delay))
    );
  }
  return mockFn;
};

// 测试环境设置
export const setupTestEnvironment = () => {
  // 设置测试环境变量
  process.env.NODE_ENV = 'test';

  // Mock console方法以避免测试中的噪音
  const originalConsole = { ...console };
  beforeAll(() => {
    console.error = jest.fn();
    console.warn = jest.fn();
  });

  afterAll(() => {
    console.error = originalConsole.error;
    console.warn = originalConsole.warn;
  });
};

// 测试数据清理
export const cleanupTestData = () => {
  // 清理localStorage
  localStorage.clear();

  // 清理sessionStorage
  sessionStorage.clear();

  // 清理DOM
  document.body.innerHTML = '';

  // 清理所有定时器
  jest.clearAllTimers();

  // 清理所有Mock
  jest.clearAllMocks();
};

// 测试断言工具
export const expectElementToBeVisible = (element: HTMLElement) => {
  expect(element).toBeInTheDocument();
  expect(element).toBeVisible();
};

export const expectElementToBeHidden = (element: HTMLElement) => {
  expect(element).toBeInTheDocument();
  expect(element).not.toBeVisible();
};

export const expectElementToHaveText = (element: HTMLElement, text: string) => {
  expect(element).toHaveTextContent(text);
};

export const expectElementToHaveClass = (element: HTMLElement, className: string) => {
  expect(element).toHaveClass(className);
};

// 异步测试工具
export const waitForAsync = (callback: () => void, timeout = 1000) => {
  return new Promise<void>((resolve, reject) => {
    const startTime = Date.now();

    const check = () => {
      try {
        callback();
        resolve();
      } catch (error) {
        if (Date.now() - startTime > timeout) {
          reject(error);
        } else {
          setTimeout(check, 10);
        }
      }
    };

    check();
  });
};

// 导出所有工具
export * from '@testing-library/react';
export { customRender as render };
