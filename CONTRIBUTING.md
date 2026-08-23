# 贡献指南 · Contributing to Photon Concerto

首先,感谢你愿意为 **光粒协奏曲 (Photon Concerto)** 做出贡献!这篇文档说明如何参与本项目的开发。

## 1. 项目背景

- **作者 / 版权所有者**: 165558
- **首次发布**: 2026 年
- **许可证**: MIT(详见 [LICENSE](./LICENSE))
- **仓库**: https://github.com/165558/bug-free-journey

本项目为 100% 原创作品,所有图形通过 HTML5 Canvas 实时渲染,所有音效通过 Web Audio API 现场合成,不依赖任何第三方素材、库或外部资源。

## 2. 贡献者协议(重要)

由于本项目用于作者本人的版权认证(软件著作权登记)与商业授权,所有提交到本仓库的贡献视为:

1. 贡献者同意其提交内容以 **MIT 许可证** 形式向公众授权;
2. 贡献者授予 **165558(原作者)** 对其贡献内容非独占的、全球范围的、永久的、免费的、可转授权的权利,用于:
   - 进行软件著作权登记
   - 进行商业/非商业使用、修改、再发布
   - 在不署贡献者姓名的情况下使用
3. 贡献者保证其提交内容为原创或已获合法授权,不侵犯任何第三方权利。

如不接受以上条款,请勿提交 Pull Request。

## 3. 开发流程

```bash
# 1. Fork & 克隆
git clone https://github.com/<你的用户名>/bug-free-journey.git
cd bug-free-journey

# 2. 新建分支
git checkout -b feat/your-feature

# 3. 本地预览(纯静态,无需构建)
python3 -m http.server 8000
# 浏览器打开 http://localhost:8000/photon_concerto.html

# 4. 提交(遵循 Conventional Commits)
git commit -m "feat: 描述你的修改"

# 5. 推送并发起 Pull Request 到 trae/agent-2abUFL 或 main
```

## 4. 代码规范

- **单文件**:保持 `photon_concerto.html` 自包含,不引入外部依赖
- **JS 风格**:2 空格缩进、模板字符串、箭头函数、IIFE 隔离作用域
- **命名**:变量 camelCase,常量 UPPER_SNAKE_CASE
- **注释**:对原创算法(如四类光粒运动模式、Web Audio 合成)保留中文注释
- **性能**:避免每帧创建大量临时对象,优先复用

## 5. 提交信息约定(Conventional Commits)

| 前缀       | 用途                  |
| ---------- | --------------------- |
| `feat:`    | 新功能 / 新玩法       |
| `fix:`     | 修复 Bug              |
| `perf:`    | 性能优化              |
| `refactor:`| 重构(无行为变化)   |
| `style:`   | 视觉 / 音效调整       |
| `docs:`    | 文档                  |
| `chore:`   | 构建 / 配置           |

示例:`feat: 增加螺旋 Boss 关卡`

## 6. 行为准则

请保持友善、尊重。任何形式的骚扰、歧视性言论将不被接受。

## 7. 联系

- Issue: https://github.com/165558/bug-free-journey/issues
- 邮箱: 165558@users.noreply.github.com
