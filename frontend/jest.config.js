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
    '!src/**/*.test.{ts,tsx}',
    '!src/**/*.spec.{ts,tsx}',
  ],

  // 覆盖率阈值 - 分级要求
  coverageThreshold: {
    global: {
      branches: 75,    // 分支覆盖率
      functions: 80,   // 函数覆盖率
      lines: 80,       // 行覆盖率
      statements: 80,  // 语句覆盖率
    },
    // 核心功能更高要求
    './src/components/auth/': {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90,
    },
    './src/stores/': {
      branches: 85,
      functions: 85,
      lines: 85,
      statements: 85,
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

  // 覆盖率报告配置
  coverageDirectory: 'coverage',
  coverageReporters: [
    'text',
    'lcov',
    'html',
    'json',
    'json-summary'
  ],

  // 性能优化配置
  maxWorkers: '50%',           // 并行执行测试
  cache: true,                 // 缓存测试结果
  cacheDirectory: '.jest-cache', // 缓存目录
  testTimeout: 10000,          // 测试超时时间

  // 详细输出
  verbose: true,

  // 测试环境变量
  testEnvironmentOptions: {
    url: 'http://localhost',
  },

  // 模块解析配置
  moduleDirectories: ['node_modules', 'src'],

  // 覆盖率收集排除
  coveragePathIgnorePatterns: [
    '/node_modules/',
    '/dist/',
    '/coverage/',
    '/.jest-cache/',
    'setupTests.ts',
    'index.tsx',
  ],

  // 全局设置
  globals: {
    'ts-jest': {
      tsconfig: 'tsconfig.json',
      diagnostics: {
        warnOnly: true,
      },
    },
  },
};
