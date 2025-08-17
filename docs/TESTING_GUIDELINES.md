# AI写作助手 - 测试规范文档

## 概述

本文档定义了AI写作助手项目的完整测试规范体系，包括测试策略、规范标准、工具配置和流程管理，确保代码质量和项目稳定性。

## 测试策略

### 测试金字塔
```
测试金字塔
├── E2E测试 (少量)
│   ├── 关键用户流程
│   ├── 核心业务功能
│   └── 跨组件集成
├── 集成测试 (中等)
│   ├── 组件间交互
│   ├── API集成
│   └── 状态管理
└── 单元测试 (大量)
    ├── 组件功能
    ├── 工具函数
    └── 业务逻辑
```

### 测试覆盖率要求

#### 分级覆盖率策略
```typescript
interface CoverageRequirements {
  simple: {
    unit: 60,    // 简单任务：60%单元测试覆盖率
    integration: 0,  // 不需要集成测试
    e2e: 0       // 不需要E2E测试
  },
  medium: {
    unit: 75,    // 中等任务：75%单元测试覆盖率
    integration: 50, // 50%集成测试覆盖率
    e2e: 20      // 20%E2E测试覆盖率
  },
  complex: {
    unit: 85,    // 复杂任务：85%单元测试覆盖率
    integration: 70, // 70%集成测试覆盖率
    e2e: 40      // 40%E2E测试覆盖率
  }
}
```

#### 核心功能覆盖率
- **认证系统**: 90%+ 覆盖率
- **AI写作功能**: 85%+ 覆盖率
- **状态管理**: 80%+ 覆盖率
- **UI组件**: 75%+ 覆盖率

### 测试优先级

#### P0 - 关键功能 (必须测试)
- 用户认证和授权
- 核心AI写作功能
- 数据保存和同步
- 错误处理和恢复

#### P1 - 重要功能 (强烈推荐)
- 用户界面交互
- 状态管理逻辑
- API集成
- 性能关键路径

#### P2 - 一般功能 (推荐)
- 辅助功能
- 配置选项
- 日志记录
- 非关键路径

## 测试规范

### 测试文件命名规范

#### 文件结构
```
src/
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   └── __tests__/
│   │       └── LoginForm.test.tsx
├── stores/
│   ├── authStore.ts
│   └── __tests__/
│       └── authStore.test.ts
└── utils/
    ├── validation.ts
    └── __tests__/
        └── validation.test.ts
```

#### 命名约定
- **单元测试**: `ComponentName.test.tsx`
- **集成测试**: `ComponentName.integration.test.tsx`
- **E2E测试**: `ComponentName.e2e.test.tsx`
- **测试工具**: `test-utils.ts`

### 测试用例编写标准

#### 测试结构
```typescript
describe('ComponentName', () => {
  // 测试组描述
  describe('功能测试', () => {
    // 每个测试前执行
    beforeEach(() => {
      // 设置测试环境
    });

    // 每个测试后执行
    afterEach(() => {
      // 清理测试环境
    });

    it('应该正确执行某个功能', async () => {
      // 准备 (Arrange)
      const props = { /* 测试数据 */ };
      
      // 执行 (Act)
      const result = await someFunction(props);
      
      // 验证 (Assert)
      expect(result).toBe(expectedValue);
    });
  });
});
```

#### 测试命名规范
```typescript
// ✅ 好的测试命名
it('应该在用户输入有效邮箱时通过验证', () => {});
it('应该在密码长度不足时显示错误信息', () => {});
it('应该在网络错误时显示友好的错误提示', () => {});

// ❌ 不好的测试命名
it('should work', () => {});
it('test function', () => {});
it('case 1', () => {});
```

#### 测试数据管理
```typescript
// 测试数据工厂
const createMockUser = (overrides: Partial<User> = {}): User => ({
  id: 1,
  username: 'testuser',
  email: 'test@example.com',
  isActive: true,
  isVerified: true,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  lastLogin: '2024-01-01T00:00:00Z',
  ...overrides
});

// 测试数据常量
const TEST_DATA = {
  VALID_EMAIL: 'test@example.com',
  INVALID_EMAIL: 'invalid-email',
  VALID_PASSWORD: 'Password123',
  SHORT_PASSWORD: '123',
} as const;
```

### Mock数据管理

#### Mock策略
```typescript
// 1. 外部依赖Mock
jest.mock('axios', () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
}));

// 2. 模块Mock
jest.mock('../api/auth', () => ({
  loginUser: jest.fn(),
  registerUser: jest.fn(),
}));

// 3. 组件Mock
jest.mock('../components/SomeComponent', () => ({
  SomeComponent: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="mocked-component">{children}</div>
  ),
}));
```

#### Mock数据组织
```typescript
// __mocks__/api/auth.ts
export const mockAuthAPI = {
  loginUser: jest.fn().mockResolvedValue({
    user: createMockUser(),
    token: createMockToken(),
  }),
  registerUser: jest.fn().mockResolvedValue(createMockUser()),
  logoutUser: jest.fn().mockResolvedValue(undefined),
};

// 在每个测试文件中使用
import { mockAuthAPI } from '../__mocks__/api/auth';
jest.mock('../api/auth', () => mockAuthAPI);
```

## 测试工具配置

### Jest配置优化

#### 基础配置
```javascript
// jest.config.js
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  
  // 模块路径映射
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
  },
  
  // 覆盖率配置
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/index.tsx',
    '!src/setupTests.ts',
    '!src/**/*.stories.tsx',
  ],
  
  // 覆盖率阈值
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
  
  // 测试匹配模式
  testMatch: [
    '<rootDir>/src/**/__tests__/**/*.{ts,tsx}',
    '<rootDir>/src/**/*.{test,spec}.{ts,tsx}',
  ],
  
  // 转换配置
  transform: {
    '^.+\\.(ts|tsx)$': 'ts-jest',
  },
  
  // 模块文件扩展名
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  
  // 测试路径忽略
  testPathIgnorePatterns: ['/node_modules/', '/dist/'],
  
  // 详细输出
  verbose: true,
};
```

#### 环境设置
```typescript
// src/setupTests.ts
import '@testing-library/jest-dom';

// 全局测试设置
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock ResizeObserver
global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

// Mock IntersectionObserver
global.IntersectionObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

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
```

### 测试报告生成

#### 覆盖率报告
```json
// package.json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:coverage:html": "jest --coverage --coverageReporters=html",
    "test:coverage:lcov": "jest --coverage --coverageReporters=lcov"
  }
}
```

#### 测试报告配置
```javascript
// jest.config.js
module.exports = {
  // ... 其他配置
  
  // 覆盖率报告配置
  coverageDirectory: 'coverage',
  coverageReporters: [
    'text',
    'lcov',
    'html',
    'json',
    'json-summary'
  ],
  
  // 覆盖率收集配置
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/index.tsx',
    '!src/setupTests.ts',
    '!src/**/*.stories.tsx',
    '!src/**/*.test.{ts,tsx}',
    '!src/**/*.spec.{ts,tsx}',
  ],
};
```

## 测试流程

### 测试驱动开发流程

#### TDD循环
```
1. 编写失败的测试 (Red)
   ├── 定义期望行为
   ├── 编写测试用例
   └── 验证测试失败

2. 编写最小实现 (Green)
   ├── 实现最小代码
   ├── 通过测试
   └── 验证功能正确

3. 重构代码 (Refactor)
   ├── 优化代码结构
   ├── 保持测试通过
   └── 提高代码质量
```

#### 开发工作流
```bash
# 1. 创建功能分支
git checkout -b feature/new-component

# 2. 编写测试
# 创建 __tests__/NewComponent.test.tsx

# 3. 运行测试 (应该失败)
npm test NewComponent.test.tsx

# 4. 实现功能
# 创建 NewComponent.tsx

# 5. 运行测试 (应该通过)
npm test NewComponent.test.tsx

# 6. 检查覆盖率
npm run test:coverage

# 7. 提交代码
git add .
git commit -m "feat: add NewComponent with tests"
```

### 测试审查标准

#### 代码审查检查清单
- [ ] 测试覆盖率是否达标
- [ ] 测试用例是否完整
- [ ] 测试命名是否清晰
- [ ] Mock数据是否合理
- [ ] 测试是否独立
- [ ] 测试是否可维护
- [ ] 测试是否可读

#### 测试质量评估
```typescript
// 测试质量评分标准
interface TestQualityScore {
  coverage: number;        // 覆盖率 (0-100)
  completeness: number;    // 完整性 (0-100)
  readability: number;     // 可读性 (0-100)
  maintainability: number; // 可维护性 (0-100)
  independence: number;    // 独立性 (0-100)
}

// 质量等级
const QUALITY_LEVELS = {
  EXCELLENT: 90,  // 优秀
  GOOD: 80,       // 良好
  ACCEPTABLE: 70, // 可接受
  NEEDS_IMPROVEMENT: 60, // 需要改进
  POOR: 50,       // 差
} as const;
```

### 测试维护策略

#### 测试维护计划
```
日常维护
├── 定期运行测试套件
├── 检查测试覆盖率
├── 更新过时的测试
└── 优化测试性能

定期审查
├── 审查测试质量
├── 识别测试债务
├── 优化测试策略
└── 更新测试工具

重构维护
├── 重构测试代码
├── 合并重复测试
├── 简化复杂测试
└── 提高测试效率
```

#### 测试债务管理
```typescript
// 测试债务类型
enum TestDebtType {
  MISSING_TESTS = 'missing_tests',           // 缺少测试
  OUTDATED_TESTS = 'outdated_tests',         // 过时测试
  SLOW_TESTS = 'slow_tests',                 // 慢测试
  FRAGILE_TESTS = 'fragile_tests',           // 脆弱测试
  DUPLICATE_TESTS = 'duplicate_tests',       // 重复测试
  COMPLEX_TESTS = 'complex_tests',           // 复杂测试
}

// 测试债务优先级
enum TestDebtPriority {
  HIGH = 'high',     // 高优先级
  MEDIUM = 'medium', // 中优先级
  LOW = 'low',       // 低优先级
}

// 测试债务记录
interface TestDebt {
  id: string;
  type: TestDebtType;
  priority: TestDebtPriority;
  description: string;
  file: string;
  line?: number;
  estimatedEffort: number; // 小时
  created: Date;
  resolved?: Date;
}
```

## 最佳实践

### 测试编写最佳实践

#### 1. 测试隔离
```typescript
// ✅ 好的做法：每个测试独立
describe('UserService', () => {
  beforeEach(() => {
    // 重置所有Mock
    jest.clearAllMocks();
    // 清理数据库
    clearTestDatabase();
  });

  afterEach(() => {
    // 清理测试数据
    cleanupTestData();
  });
});
```

#### 2. 测试数据管理
```typescript
// ✅ 好的做法：使用工厂函数
const createTestUser = (overrides = {}) => ({
  id: 1,
  name: 'Test User',
  email: 'test@example.com',
  ...overrides,
});

// ✅ 好的做法：使用测试常量
const TEST_CONSTANTS = {
  VALID_EMAIL: 'test@example.com',
  INVALID_EMAIL: 'invalid-email',
  MIN_PASSWORD_LENGTH: 8,
} as const;
```

#### 3. 异步测试处理
```typescript
// ✅ 好的做法：正确处理异步
it('应该异步加载用户数据', async () => {
  const userService = new UserService();
  
  const user = await userService.getUser(1);
  
  expect(user).toEqual(expectedUser);
  expect(userService.getUser).toHaveBeenCalledWith(1);
});

// ✅ 好的做法：使用 waitFor
it('应该在加载完成后显示用户信息', async () => {
  render(<UserProfile userId={1} />);
  
  await waitFor(() => {
    expect(screen.getByText('User Name')).toBeInTheDocument();
  });
});
```

### 性能优化最佳实践

#### 1. 测试执行优化
```javascript
// jest.config.js
module.exports = {
  // 并行执行测试
  maxWorkers: '50%',
  
  // 缓存测试结果
  cache: true,
  cacheDirectory: '.jest-cache',
  
  // 只运行变更的测试
  onlyChanged: true,
  
  // 测试超时设置
  testTimeout: 10000,
};
```

#### 2. Mock优化
```typescript
// ✅ 好的做法：按需Mock
jest.mock('heavy-library', () => ({
  heavyFunction: jest.fn().mockReturnValue('mocked-result'),
}));

// ✅ 好的做法：避免过度Mock
// 只Mock外部依赖，不Mock内部逻辑
```

### 可维护性最佳实践

#### 1. 测试组织
```typescript
// ✅ 好的做法：按功能组织测试
describe('LoginForm', () => {
  describe('表单验证', () => {
    it('应该验证邮箱格式', () => {});
    it('应该验证密码长度', () => {});
  });

  describe('提交处理', () => {
    it('应该成功提交有效数据', () => {});
    it('应该处理提交错误', () => {});
  });

  describe('用户体验', () => {
    it('应该显示加载状态', () => {});
    it('应该支持键盘导航', () => {});
  });
});
```

#### 2. 测试文档
```typescript
/**
 * LoginForm组件测试
 * 
 * 测试覆盖范围：
 * - 表单验证逻辑
 * - 用户交互行为
 * - 错误处理机制
 * - 可访问性要求
 * 
 * 测试数据：
 * - 有效用户凭据
 * - 无效输入数据
 * - 网络错误场景
 */
describe('LoginForm', () => {
  // 测试实现...
});
```

## 常见问题解决

### Q: 如何处理复杂的异步测试？
A: 使用 `waitFor` 和 `act` 来正确处理异步操作，确保测试等待所有异步操作完成。

### Q: 如何Mock复杂的第三方库？
A: 创建专门的Mock模块，只Mock必要的功能，避免过度Mock。

### Q: 如何处理测试数据清理？
A: 使用 `beforeEach` 和 `afterEach` 钩子，确保每个测试都有干净的测试环境。

### Q: 如何提高测试执行速度？
A: 使用并行执行、缓存机制，避免不必要的Mock和复杂设置。

### Q: 如何处理测试覆盖率不足？
A: 识别关键业务逻辑，优先为这些功能编写测试，逐步提高覆盖率。

## 更新日志

### v1.0.0 (当前版本)
- ✅ 完整的测试规范体系
- ✅ 分级覆盖率策略
- ✅ 测试工具配置优化
- ✅ 测试流程管理
- ✅ 最佳实践指南

---

**记住**: 良好的测试是高质量代码的基础，遵循这些规范能够显著提高项目的稳定性和可维护性！
