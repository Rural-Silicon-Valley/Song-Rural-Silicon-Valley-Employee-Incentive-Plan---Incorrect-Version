# 乡村硅谷游戏化打卡平台

员工内部激励平台的整体工程框架。包含后端 NestJS 服务、前端 Next.js 应用以及设计/文档资料。

## 目录结构

```text
├─ backend/        # NestJS API 服务骨架
├─ frontend/       # Next.js Web 前端
└─ docs/           # 需求文档、设计稿、图示
```

## 快速开始

### 1. 安装依赖

```powershell
cd backend
npm install

cd ..\frontend
npm install
```

### 2. 启动开发环境

```powershell
# 启动后端 (默认 http://localhost:3000)
cd backend
npm run dev

# 启动前端 (默认 http://localhost:3000，建议调整端口)
cd ..\frontend
npm run dev -- --port 3001
```

> 注意：当前仅提供基础骨架，需要根据需求补充模块、控制器、API 接口和页面。

## 关联文档

- `docs/system-design.md`：系统设计稿
- `docs/api-template.md`：API 与数据结构模板
- `docs/diagrams.md`：ER 图、流程图、用例图等
