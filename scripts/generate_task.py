#!/usr/bin/env python3
import sys
import argparse
from datetime import datetime
from typing import Dict, List, Optional
from enum import Enum


class TaskComplexity(Enum):
    """任务复杂度枚举"""
    SIMPLE = "simple"
    MEDIUM = "medium"
    COMPLEX = "complex"


class TaskType(Enum):
    """任务类型枚举"""
    FRONTEND = "frontend"
    BACKEND = "backend"


class GuidelineLevel(Enum):
    """规范级别枚举"""
    CORE = "core"      # 核心规范 (必须遵守)
    STANDARD = "standard"  # 标准规范 (推荐遵守)
    STRICT = "strict"  # 严格规范 (最高要求)


class TaskGenerator:
    """智能任务生成器"""
    
    def __init__(self):
        self.current_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        
        # 核心规范 (所有任务都必须遵守)
        self.core_guidelines = {
            "safety": [
                "禁止使用eval()、exec()、__import__()等危险函数",
                "禁止直接访问文件系统",
                "禁止进行外部网络请求",
                "所有用户输入必须验证"
            ],
            "quality": [
                "所有函数必须有类型提示",
                "必须包含错误处理",
                "必须添加适当的注释",
                "代码必须经过验证和测试"
            ],
            "boundary": [
                "单文件最大行数：500行",
                "单次生成最大文件数：3个",
                "响应时间限制：10秒",
                "内存使用限制：100MB"
            ]
        }
        
        # 标准规范 (推荐遵守)
        self.standard_guidelines = {
            "frontend": {
                "naming": "TypeScript: camelCase命名，严格类型检查",
                "testing": "包含单元测试和集成测试",
                "accessibility": "支持键盘导航和屏幕阅读器",
                "performance": "组件渲染优化和懒加载"
            },
            "backend": {
                "naming": "Python: snake_case命名，必须有类型提示",
                "testing": "包含单元测试和API测试",
                "security": "JWT认证和密码加密",
                "performance": "数据库查询优化和缓存"
            }
        }
        
        # 严格规范 (高级要求)
        self.strict_guidelines = {
            "frontend": {
                "coverage": "测试覆盖率 > 80%",
                "documentation": "完整的组件文档和Storybook",
                "optimization": "代码分割和性能监控",
                "accessibility": "WCAG 2.1 AA级别合规"
            },
            "backend": {
                "coverage": "测试覆盖率 > 90%",
                "documentation": "完整的API文档和OpenAPI规范",
                "monitoring": "日志记录和性能监控",
                "security": "安全审计和漏洞扫描"
            }
        }

    def get_complexity_guidelines(self, task_type: TaskType, complexity: TaskComplexity) -> Dict:
        """
        根据任务类型和复杂度获取相应的规范
        
        Args:
            task_type: 任务类型
            complexity: 任务复杂度
            
        Returns:
            规范字典
        """
        guidelines = {
            "core": self.core_guidelines,
            "standard": self.standard_guidelines.get(task_type.value, {}),
            "strict": {}
        }
        
        # 根据复杂度调整规范严格程度
        if complexity == TaskComplexity.SIMPLE:
            # 简单任务：只使用核心规范
            guidelines["standard"] = {}
            guidelines["strict"] = {}
        elif complexity == TaskComplexity.MEDIUM:
            # 中等任务：使用核心和标准规范
            guidelines["strict"] = {}
        elif complexity == TaskComplexity.COMPLEX:
            # 复杂任务：使用所有规范
            guidelines["strict"] = self.strict_guidelines.get(task_type.value, {})
        
        return guidelines

    def get_tech_stack(self, task_type: TaskType, complexity: TaskComplexity) -> List[str]:
        """
        根据任务类型和复杂度获取技术栈
        
        Args:
            task_type: 任务类型
            complexity: 任务复杂度
            
        Returns:
            技术栈列表
        """
        if task_type == TaskType.FRONTEND:
            base_stack = [
                "React 18 + TypeScript",
                "Tailwind CSS + Headless UI",
                "Zustand (状态管理)",
                "React Hook Form + Zod (表单验证)"
            ]
            
            if complexity == TaskComplexity.SIMPLE:
                return base_stack[:2]  # 只返回基础技术栈
            elif complexity == TaskComplexity.MEDIUM:
                return base_stack
            else:  # COMPLEX
                return base_stack + [
                    "Jest + React Testing Library (测试)",
                    "Storybook (组件文档)",
                    "Lighthouse (性能监控)"
                ]
        else:  # BACKEND
            base_stack = [
                "Python 3.11+ + FastAPI",
                "PostgreSQL + SQLAlchemy",
                "JWT (认证)",
                "Pydantic (数据验证)"
            ]
            
            if complexity == TaskComplexity.SIMPLE:
                return base_stack[:2]
            elif complexity == TaskComplexity.MEDIUM:
                return base_stack
            else:  # COMPLEX
                return base_stack + [
                    "Pytest (测试)",
                    "Redis (缓存)",
                    "Prometheus (监控)"
                ]

    def get_checklist(self, complexity: TaskComplexity) -> List[str]:
        """
        根据复杂度获取检查清单
        
        Args:
            complexity: 任务复杂度
            
        Returns:
            检查清单列表
        """
        base_checklist = [
            "代码符合命名规范",
            "包含错误处理",
            "添加适当注释",
            "进行输入验证",
            "在功能边界内",
            "遵循安全要求"
        ]
        
        if complexity == TaskComplexity.SIMPLE:
            return base_checklist
        elif complexity == TaskComplexity.MEDIUM:
            return base_checklist + [
                "包含单元测试",
                "支持键盘导航",
                "响应式设计"
            ]
        else:  # COMPLEX
            return base_checklist + [
                "包含单元测试",
                "包含集成测试",
                "测试覆盖率达标",
                "性能优化",
                "可访问性合规",
                "文档完整"
            ]

    def generate_task(self, task_type: str, description: str, complexity: str = "medium") -> str:
        """
        生成开发任务规范
        
        Args:
            task_type: 任务类型 (frontend/backend)
            description: 任务描述
            complexity: 任务复杂度 (simple/medium/complex)
            
        Returns:
            格式化的任务规范字符串
        """
        try:
            # 验证输入参数
            if task_type not in ["frontend", "backend"]:
                raise ValueError("任务类型必须是 frontend 或 backend")
            
            if complexity not in ["simple", "medium", "complex"]:
                raise ValueError("复杂度必须是 simple、medium 或 complex")
            
            # 转换为枚举
            task_type_enum = TaskType(task_type)
            complexity_enum = TaskComplexity(complexity)
            
            # 获取规范
            guidelines = self.get_complexity_guidelines(task_type_enum, complexity_enum)
            tech_stack = self.get_tech_stack(task_type_enum, complexity_enum)
            checklist = self.get_checklist(complexity_enum)
            
            # 生成规范文本
            output = []
            output.append(f"# 开发任务：{description}")
            output.append("")
            output.append("## 请严格按照以下规范进行开发")
            output.append("")
            
            # 核心规范
            output.append("### 核心规范 (必须遵守)")
            output.append("1. 安全第一：禁止危险操作，确保代码安全")
            output.append("2. 质量优先：代码必须经过验证和测试")
            output.append("3. 规范统一：遵循统一的编码规范")
            output.append("4. 功能边界：严格控制在定义的功能范围内")
            output.append("")
            
            # 安全要求
            output.append("### 安全要求")
            for guideline in guidelines["core"]["safety"]:
                output.append(f"- {guideline}")
            output.append("")
            
            # 质量要求
            output.append("### 质量要求")
            for guideline in guidelines["core"]["quality"]:
                output.append(f"- {guideline}")
            output.append("")
            
            # 功能边界
            output.append("### 功能边界")
            for guideline in guidelines["core"]["boundary"]:
                output.append(f"- {guideline}")
            output.append("")
            
            # 标准规范 (如果有)
            if guidelines["standard"]:
                output.append("### 标准规范 (推荐遵守)")
                for category, items in guidelines["standard"].items():
                    if isinstance(items, dict):
                        for key, value in items.items():
                            output.append(f"- **{key.title()}**: {value}")
                    else:
                        output.append(f"- {items}")
                output.append("")
            
            # 严格规范 (如果有)
            if guidelines["strict"]:
                output.append("### 严格规范 (高级要求)")
                for category, items in guidelines["strict"].items():
                    if isinstance(items, dict):
                        for key, value in items.items():
                            output.append(f"- **{key.title()}**: {value}")
                    else:
                        output.append(f"- {items}")
                output.append("")
            
            # 技术栈
            output.append(f"### 技术栈 ({task_type})")
            for tech in tech_stack:
                output.append(f"- {tech}")
            output.append("")
            
            # 开发检查清单
            output.append("### 开发检查清单")
            for item in checklist:
                output.append(f"- [ ] {item}")
            output.append("")
            
            # 任务信息
            output.append("---")
            output.append("")
            output.append(f"**具体任务：{description}**")
            output.append("")
            output.append("请确保：")
            output.append("1. 严格遵循所有规范")
            output.append("2. 在功能边界内开发")
            output.append("3. 包含必要的测试")
            output.append("4. 遵循安全要求")
            output.append("")
            output.append(f"**项目路径**: /Users/leeshinglo/ai-writing-lab")
            output.append(f"**开发时间**: {self.current_time}")
            output.append(f"**任务复杂度**: {complexity.upper()}")
            output.append("")
            output.append("✅ 请将上述内容复制到Cursor的AI对话中使用")
            
            return "\n".join(output)
            
        except Exception as e:
            return f"生成任务规范失败: {str(e)}"


def main():
    """主函数"""
    parser = argparse.ArgumentParser(description="智能任务生成器")
    parser.add_argument("task_type", choices=["frontend", "backend"], help="任务类型")
    parser.add_argument("description", help="任务描述")
    parser.add_argument("--complexity", "-c", choices=["simple", "medium", "complex"], 
                       default="medium", help="任务复杂度 (默认: medium)")
    
    args = parser.parse_args()
    
    # 创建任务生成器
    generator = TaskGenerator()
    
    # 生成任务规范
    result = generator.generate_task(args.task_type, args.description, args.complexity)
    
    # 输出结果
    print(result)


if __name__ == "__main__":
    main()
