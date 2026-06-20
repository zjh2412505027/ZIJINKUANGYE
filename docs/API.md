# 紫金合规平台 API 接口文档

## 版本信息

| 项目 | 说明 |
|------|------|
| **API 版本** | v1.0.0 |
| **基础 URL** | `/api/v1` |
| **认证方式** | JWT Bearer Token |
| **文档更新** | 2026-06-16 |

---

## 通用说明

### 请求格式

- Content-Type: `application/json`
- Accept: `application/json`

### 响应格式

```json
{
  "success": true,
  "data": { },
  "message": "操作结果描述",
  "status": 200
}
```

### 错误响应

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "错误描述",
    "details": { }
  },
  "status": 400
}
```

### 认证

需要在请求头中携带 JWT Token：

```
Authorization: Bearer <token>
```

---

## 1. 认证接口

### 1.1 用户登录

- **接口**：`POST /api/v1/auth/login`
- **描述**：用户登录获取认证 token

**请求参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | string | 是 | 用户名 |
| password | string | 是 | 密码 |

**请求示例**

```json
{
  "username": "admin",
  "password": "admin123"
}
```

**响应示例**

```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": 1,
      "username": "admin",
      "name": "管理员",
      "email": "admin@zijin.com",
      "role": "admin"
    }
  }
}
```

### 1.2 用户登出

- **接口**：`POST /api/v1/auth/logout`
- **描述**：用户登出系统
- **权限**：需要认证

### 1.3 获取用户信息

- **接口**：`GET /api/v1/auth/profile`
- **描述**：获取当前登录用户的详细信息
- **权限**：需要认证

### 1.4 更新用户信息

- **接口**：`PUT /api/v1/auth/profile`
- **描述**：更新当前登录用户的个人资料
- **权限**：需要认证

---

## 2. 文献库接口

### 2.1 获取文献列表

- **接口**：`GET /api/v1/documents`
- **描述**：分页获取合规文献列表，支持多条件筛选

**查询参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | number | 否 | 页码，默认 1 |
| pageSize | number | 否 | 每页数量，默认 10 |
| category | string | 否 | 分类筛选 |
| region | string | 否 | 地区筛选 |
| riskLevel | string | 否 | 风险等级筛选（高/中/低） |
| keyword | string | 否 | 关键词搜索 |

**响应示例**

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "title": "海南自由贸易港建设总体方案",
        "sourceType": "政策文件",
        "region": "海南自贸港",
        "category": "自贸港政策",
        "riskLevel": "低",
        "keywords": ["六大自由", "一线放开"],
        "summary": "海南自由贸易港总体方案...",
        "publishDate": "2020-06-01"
      }
    ],
    "total": 50,
    "page": 1,
    "pageSize": 10
  }
}
```

### 2.2 获取文献详情

- **接口**：`GET /api/v1/documents/:id`
- **描述**：根据文献 ID 获取详细信息

### 2.3 搜索文献

- **接口**：`POST /api/v1/documents/search`
- **描述**：高级搜索文献

**请求参数**

```json
{
  "keyword": "自贸港",
  "filters": {
    "category": "自贸港政策",
    "region": "海南自贸港",
    "riskLevel": "低"
  }
}
```

### 2.4 获取文献统计

- **接口**：`GET /api/v1/documents/stats`
- **描述**：获取文献统计数据

**响应示例**

```json
{
  "success": true,
  "data": {
    "total": 50,
    "byCategory": {
      "自贸港政策": 15,
      "税收政策": 12
    },
    "byRegion": {
      "海南自贸港": 20,
      "中国大陆": 10
    },
    "byRiskLevel": {
      "high": 5,
      "medium": 15,
      "low": 30
    }
  }
}
```

---

## 3. 风险分析接口

### 3.1 获取分析概览

- **接口**：`GET /api/v1/analysis/overview`
- **描述**：获取风险分析整体概览数据

### 3.2 获取地区风险分布

- **接口**：`GET /api/v1/analysis/regions`
- **描述**：按地区统计的风险分布数据

### 3.3 获取分类风险分布

- **接口**：`GET /api/v1/analysis/categories`
- **描述**：按合规主题分类的风险分布数据

### 3.4 获取业务阶段分布

- **接口**：`GET /api/v1/analysis/stages`
- **描述**：按业务生命周期阶段分布数据

### 3.5 获取高风险文献列表

- **接口**：`GET /api/v1/analysis/high-risk`
- **描述**：获取所有高风险等级的文献列表

---

## 4. 专题接口

### 4.1 获取专题列表

- **接口**：`GET /api/v1/topics`
- **描述**：获取所有合规专题列表

### 4.2 获取专题详情

- **接口**：`GET /api/v1/topics/:id`
- **描述**：根据专题 ID 获取专题详细信息

### 4.3 获取专题下的文献

- **接口**：`GET /api/v1/topics/:id/documents`
- **描述**：获取指定专题下的所有文献

---

## 5. 模板接口

### 5.1 获取模板列表

- **接口**：`GET /api/v1/templates`
- **描述**：获取合规模板列表

**查询参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| category | string | 否 | 分类筛选 |

### 5.2 获取模板分类

- **接口**：`GET /api/v1/templates/categories`
- **描述**：获取模板分类及数量

---

## 6. 工作台接口

### 6.1 获取收藏列表

- **接口**：`GET /api/v1/workspace/favorites`
- **描述**：获取当前用户的收藏列表
- **权限**：需要认证

### 6.2 添加收藏

- **接口**：`POST /api/v1/workspace/favorites`
- **描述**：添加文献到收藏
- **权限**：需要认证

**请求参数**

```json
{
  "documentId": 1,
  "title": "海南自贸港政策"
}
```

### 6.3 移除收藏

- **接口**：`DELETE /api/v1/workspace/favorites/:id`
- **描述**：移除指定收藏
- **权限**：需要认证

### 6.4 获取笔记列表

- **接口**：`GET /api/v1/workspace/notes`
- **描述**：获取当前用户的笔记列表
- **权限**：需要认证

### 6.5 创建笔记

- **接口**：`POST /api/v1/workspace/notes`
- **描述**：创建新的笔记
- **权限**：需要认证

### 6.6 更新笔记

- **接口**：`PUT /api/v1/workspace/notes/:id`
- **描述**：更新指定笔记内容
- **权限**：需要认证

### 6.7 删除笔记

- **接口**：`DELETE /api/v1/workspace/notes/:id`
- **描述**：删除指定笔记
- **权限**：需要认证

### 6.8 获取追踪列表

- **接口**：`GET /api/v1/workspace/tracking`
- **描述**：获取当前用户追踪的专题列表
- **权限**：需要认证

### 6.9 获取通知列表

- **接口**：`GET /api/v1/workspace/notifications`
- **描述**：获取系统通知列表

### 6.10 标记通知已读

- **接口**：`PUT /api/v1/workspace/notifications/:id/read`
- **描述**：将指定通知标记为已读

---

## 7. 搜索接口

### 7.1 全局搜索

- **接口**：`GET /api/v1/search`
- **描述**：跨模块的全局搜索

**查询参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| q | string | 是 | 搜索关键词 |

### 7.2 搜索建议

- **接口**：`GET /api/v1/search/suggestions`
- **描述**：获取搜索关键词的智能建议

**查询参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| q | string | 是 | 搜索关键词 |

---

## 数据结构定义

### Document（文献）

```typescript
interface Document {
  id: number
  title: string
  sourceType: string
  region: string
  country: string
  businessStage: string
  category: string
  riskLevel: '高' | '中' | '低'
  keywords: string[]
  summary: string
  excerpt: string
  analysis: string
  analysisResult: {
    mainTopic: string
    compliancePoints: string[]
    riskReason: string
    suggestion: string
  }
  sourceName: string
  sourceUrl: string
  publishDate: string
  collectDate: string
}
```

### Topic（专题）

```typescript
interface Topic {
  id: string
  name: string
  description: string
  icon: string
  color: string
  docCount: number
  tags: string[]
  updatedAt: string
}
```

### Template（模板）

```typescript
interface Template {
  id: number
  name: string
  category: string
  description: string
  format: string
  downloads: number
  tags: string[]
}
```

---

## 错误码说明

| 错误码 | HTTP 状态码 | 说明 |
|--------|------------|------|
| BAD_REQUEST | 400 | 请求参数错误 |
| UNAUTHORIZED | 401 | 认证失败 |
| FORBIDDEN | 403 | 无权限访问 |
| NOT_FOUND | 404 | 资源不存在 |
| SERVER_ERROR | 500 | 服务器内部错误 |
| TIMEOUT | 408 | 请求超时 |
| NETWORK_ERROR | 0 | 网络错误 |

---

## 开发环境配置

### 启动后端服务

```bash
cd server
npm install
npm start
```

### 启动前端服务

```bash
npm run dev
```

### 测试账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 管理员 | `admin` | `admin123` |
| 普通用户 | `user` | `user123` |

---

## 注意事项

> **重要**：本文档中涉及的背景视频元素及其相关属性保持原样，不做修改。
