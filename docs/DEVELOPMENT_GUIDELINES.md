# AI写作助手 - 开发规范文档

## 项目概述
- **项目名称**: AI写作助手
- **技术栈**: React + TypeScript (前端) + Python + FastAPI (后端)
- **开发模式**: LLM辅助开发 (Cursor IDE)
- **项目路径**: `/Users/leeshinglo/ai-writing-lab`

## 核心开发原则
1. **安全第一**: 禁止危险操作，确保代码安全
2. **质量优先**: 代码必须经过验证和测试
3. **规范统一**: 遵循统一的编码规范
4. **功能边界**: 严格控制在定义的功能范围内

## 开发约束

### 禁止操作
- ❌ 使用 `eval()`, `exec()`, `__import__()` 等危险函数
- ❌ 直接访问文件系统 (除了项目目录)
- ❌ 进行外部网络请求 (除了API调用)
- ❌ 修改系统配置
- ❌ 访问敏感数据

### 必需操作
- ✅ 所有函数必须有类型提示
- ✅ 必须包含错误处理
- ✅ 必须添加适当的注释
- ✅ 必须进行输入验证
- ✅ 必须记录关键日志

## 代码规范

### 命名规范
- **变量/函数**: snake_case (Python) / camelCase (TypeScript)
- **类名**: PascalCase
- **常量**: UPPER_SNAKE_CASE
- **文件名**: snake_case.py 或 PascalCase.tsx

### 项目结构
```
ai-writing-lab/
├── docs/                    # 文档目录
│   ├── DEVELOPMENT_GUIDELINES.md
│   ├── FRONTEND_GUIDELINES.md
│   └── BACKEND_GUIDELINES.md
├── scripts/                 # 工具脚本
│   └── generate_task.py
├── frontend/               # 前端项目
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
├── backend/                # 后端项目
│   ├── app/
│   ├── requirements.txt
│   └── main.py
└── .vscode/               # VS Code配置
    ├── settings.json
    └── tasks.json
```

### 代码模板

#### React组件模板
```typescript
import React from 'react';

interface ComponentNameProps {
  // 属性定义
}

export const ComponentName: React.FC<ComponentNameProps> = ({ 
  // 属性解构
}) => {
  // 组件逻辑
  return (
    // JSX
  );
};
```

#### Python函数模板
```python
from typing import Optional, List, Dict
import logging

logger = logging.getLogger(__name__)

def function_name(param: str) -> Optional[str]:
    """
    函数描述
    
    Args:
        param: 参数描述
        
    Returns:
        返回值描述
        
    Raises:
        ValueError: 错误描述
    """
    try:
        # 实现逻辑
        pass
    except Exception as e:
        logger.error(f"函数执行失败: {e}")
        raise ValueError(f"处理失败: {e}")
```

## 功能边界
- **单文件最大行数**: 500行
- **单次生成最大文件数**: 3个
- **响应时间限制**: 10秒
- **内存使用限制**: 100MB

## 技术栈约束
- **前端**: React 18 + TypeScript + Tailwind CSS
- **后端**: Python 3.11+ + FastAPI + PostgreSQL
- **状态管理**: Zustand (前端) / 无全局状态 (后端)
- **测试**: Jest + React Testing Library (前端) / Pytest (后端)

## 开发检查清单
- [ ] 代码符合命名规范
- [ ] 包含错误处理
- [ ] 添加适当注释
- [ ] 进行输入验证
- [ ] 在功能边界内
- [ ] 遵循安全要求
- [ ] 包含单元测试

## 安全要求
- 所有用户输入必须验证
- 禁止直接访问文件系统
- 禁止进行外部网络请求
- 敏感信息必须加密

## 性能要求
- API响应时间 < 10秒
- 内存使用 < 100MB
- 并发用户数 > 100
- 数据库查询 < 1秒
