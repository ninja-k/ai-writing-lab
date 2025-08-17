# AI写作助手 - Git使用规范

## 概述

本文档定义了AI写作助手项目的Git使用规范，包括提交规范、分支策略、工作流程等，确保代码版本管理的规范性和团队协作的效率。

## 提交规范

### 提交信息格式

使用[Conventional Commits](https://www.conventionalcommits.org/)规范：

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

### 提交类型

- **feat**: 新功能
- **fix**: 修复bug
- **docs**: 文档更新
- **style**: 代码格式调整（不影响功能）
- **refactor**: 代码重构
- **perf**: 性能优化
- **test**: 测试相关
- **chore**: 构建过程或辅助工具的变动
- **ci**: CI/CD相关
- **build**: 构建系统或外部依赖的变动

### 提交示例

```bash
# 新功能
git commit -m "feat: 添加用户登录功能"

# 修复bug
git commit -m "fix: 修复登录表单验证问题"

# 文档更新
git commit -m "docs: 更新API文档"

# 代码重构
git commit -m "refactor: 重构用户认证逻辑"

# 测试相关
git commit -m "test: 添加登录组件单元测试"

# 性能优化
git commit -m "perf: 优化组件渲染性能"

# 构建相关
git commit -m "build: 更新依赖包版本"
```

### 提交信息最佳实践

1. **使用现在时态**：使用"add"而不是"added"
2. **简洁明了**：第一行不超过50个字符
3. **详细描述**：在body中提供更多信息
4. **关联问题**：使用"Fixes #123"关联Issue

```bash
git commit -m "feat: 添加双重约束机制

- 实现智能任务生成器
- 建立测试规范体系
- 完善组件开发规范

Fixes #123"
```

## 分支策略

### 分支命名规范

- **主分支**: `master` 或 `main`
- **开发分支**: `develop`
- **功能分支**: `feature/功能名称`
- **修复分支**: `fix/问题描述`
- **发布分支**: `release/版本号`
- **热修复分支**: `hotfix/问题描述`

### 分支示例

```bash
# 功能分支
feature/user-authentication
feature/ai-writing-editor
feature/dual-constraint-mechanism

# 修复分支
fix/login-validation
fix/component-rendering
fix/test-coverage

# 发布分支
release/v1.0.0
release/v1.1.0

# 热修复分支
hotfix/critical-security-issue
hotfix/production-bug
```

### Git Flow工作流

```
master (main)
├── develop
│   ├── feature/user-auth
│   ├── feature/ai-editor
│   └── feature/constraints
├── release/v1.0.0
└── hotfix/critical-fix
```

## 工作流程

### 功能开发流程

1. **创建功能分支**
   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b feature/new-feature
   ```

2. **开发功能**
   ```bash
   # 编写代码
   git add .
   git commit -m "feat: 实现新功能"
   ```

3. **推送分支**
   ```bash
   git push origin feature/new-feature
   ```

4. **创建Pull Request**
   - 在GitHub/GitLab上创建PR
   - 请求代码审查
   - 通过CI/CD检查

5. **合并到develop**
   ```bash
   git checkout develop
   git pull origin develop
   git merge feature/new-feature
   git push origin develop
   ```

6. **删除功能分支**
   ```bash
   git branch -d feature/new-feature
   git push origin --delete feature/new-feature
   ```

### 发布流程

1. **创建发布分支**
   ```bash
   git checkout develop
   git checkout -b release/v1.0.0
   ```

2. **版本更新**
   - 更新版本号
   - 更新CHANGELOG
   - 修复最后的bug

3. **合并到master**
   ```bash
   git checkout master
   git merge release/v1.0.0
   git tag -a v1.0.0 -m "Release version 1.0.0"
   git push origin master --tags
   ```

4. **合并到develop**
   ```bash
   git checkout develop
   git merge release/v1.0.0
   git push origin develop
   ```

5. **删除发布分支**
   ```bash
   git branch -d release/v1.0.0
   git push origin --delete release/v1.0.0
   ```

### 热修复流程

1. **创建热修复分支**
   ```bash
   git checkout master
   git checkout -b hotfix/critical-fix
   ```

2. **修复问题**
   ```bash
   # 修复代码
   git add .
   git commit -m "fix: 修复关键问题"
   ```

3. **合并到master**
   ```bash
   git checkout master
   git merge hotfix/critical-fix
   git tag -a v1.0.1 -m "Hotfix version 1.0.1"
   git push origin master --tags
   ```

4. **合并到develop**
   ```bash
   git checkout develop
   git merge hotfix/critical-fix
   git push origin develop
   ```

5. **删除热修复分支**
   ```bash
   git branch -d hotfix/critical-fix
   git push origin --delete hotfix/critical-fix
   ```

## 代码审查

### 审查清单

- [ ] 代码符合项目规范
- [ ] 功能按预期工作
- [ ] 包含必要的测试
- [ ] 测试覆盖率达标
- [ ] 文档已更新
- [ ] 没有安全漏洞
- [ ] 性能影响可接受

### 审查流程

1. **创建Pull Request**
   - 清晰描述变更内容
   - 关联相关Issue
   - 添加标签和里程碑

2. **自动检查**
   - CI/CD流水线
   - 代码质量检查
   - 测试覆盖率检查

3. **人工审查**
   - 至少一名审查者
   - 重点关注代码质量
   - 确保符合项目规范

4. **合并代码**
   - 所有检查通过
   - 审查者批准
   - 解决所有评论

## 版本管理

### 语义化版本

使用[Semantic Versioning](https://semver.org/)规范：

```
MAJOR.MINOR.PATCH
```

- **MAJOR**: 不兼容的API修改
- **MINOR**: 向下兼容的功能性新增
- **PATCH**: 向下兼容的问题修正

### 版本示例

```
1.0.0 - 初始版本
1.1.0 - 添加新功能
1.1.1 - 修复bug
2.0.0 - 重大更新（不兼容）
```

### 标签管理

```bash
# 创建标签
git tag -a v1.0.0 -m "Release version 1.0.0"

# 推送标签
git push origin v1.0.0

# 推送所有标签
git push origin --tags

# 查看标签
git tag -l

# 查看标签详情
git show v1.0.0
```

## 最佳实践

### 1. 频繁提交

```bash
# 好的做法：小步提交
git commit -m "feat: 添加用户模型"
git commit -m "feat: 添加用户认证API"
git commit -m "feat: 添加前端登录组件"

# 不好的做法：大块提交
git commit -m "feat: 完成用户认证系统"
```

### 2. 清晰的提交信息

```bash
# 好的做法
git commit -m "fix: 修复登录表单邮箱验证问题"

# 不好的做法
git commit -m "fix bug"
```

### 3. 使用.gitignore

确保.gitignore文件包含所有不需要版本控制的文件：

```bash
# 检查是否有不应该提交的文件
git status

# 如果发现不应该提交的文件
git rm --cached <file>
```

### 4. 分支管理

```bash
# 定期清理已合并的分支
git branch --merged | grep -v "\*" | xargs -n 1 git branch -d

# 查看分支状态
git branch -vv
```

### 5. 冲突解决

```bash
# 更新分支
git fetch origin
git rebase origin/develop

# 解决冲突后
git add .
git rebase --continue
```

## 工具配置

### Git配置

```bash
# 设置用户信息
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# 设置默认编辑器
git config --global core.editor "code --wait"

# 设置默认分支名
git config --global init.defaultBranch main

# 设置提交模板
git config --global commit.template ~/.gitmessage
```

### 提交模板

创建`~/.gitmessage`文件：

```
# <type>(<scope>): <subject>
#
# <body>
#
# <footer>
```

### Git Hooks

可以使用Git Hooks来强制执行规范：

```bash
# 在.git/hooks/pre-commit中添加检查
#!/bin/sh
# 运行测试
npm test
# 运行代码检查
npm run lint
```

## 常见问题

### Q: 如何撤销最后一次提交？
A: 使用`git reset --soft HEAD~1`保留更改，或`git reset --hard HEAD~1`完全撤销。

### Q: 如何修改提交信息？
A: 使用`git commit --amend`修改最后一次提交。

### Q: 如何合并多个提交？
A: 使用`git rebase -i HEAD~n`进行交互式变基。

### Q: 如何查看文件历史？
A: 使用`git log --follow <file>`查看文件的完整历史。

### Q: 如何创建补丁？
A: 使用`git format-patch`创建补丁文件。

## 更新日志

### v1.0.0 (当前版本)
- ✅ 完整的Git使用规范
- ✅ 提交信息规范
- ✅ 分支策略
- ✅ 工作流程
- ✅ 最佳实践指南

---

**记住**: 良好的Git使用习惯是团队协作的基础，遵循这些规范能够显著提高开发效率和代码质量！
