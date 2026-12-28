# Zhidong Zhang (张智栋) · 学术个人主页与独立博客

这是 **Zhidong Zhang (张智栋)** 的个人学术主页与独立研究博客仓库，基于 Jekyll 构建并部署在 GitHub Pages。

- **线上地址：** [https://zhidongzhang.top](https://zhidongzhang.top)
- **独立博客：** [https://zhidongzhang.top/blog/](https://zhidongzhang.top/blog/)
- **英文文档（完整版）：** [README.md](../README.md)

---

## 核心特性

- **墨青灰（Slate Ink）学术视觉体系：** 采用 `Newsreader` + `Inter` + `JetBrains Mono` 字体组合，搭配通透的低饱和雾山/港湾背景与磨砂质感卡片；支持亮色 / 暗夜一键切换（无闪烁防 FOUC）。
- **时令与星夜微粒动画：** `assets/js/ambient-fx.js` 按月份自动切换白昼时令微粒（冬·六角冰晶雪花、春·樱花花瓣、夏·暖光微尘、秋·银杏与枫叶），暗夜模式自动呈现静谧星空（冬季叠加柔光雪花）；页脚提供一键开关，支持 URL 参数 `?season=winter|spring|summer|autumn` 预览。
- **两栏经典学术主页（`/`）：** 左侧固定个人资料栏，右侧依次展示 About（含 4 枚无描边柔彩研究方向色块）、News、Projects、Publications（预留位，填入数据即自动渲染论文卡片与 BibTeX）、Internships、Education、Honors & Awards。旧路径 `/cn/` 自动重定向到 `/`。
- **独立双语博客模块（`/blog/`）：** 与个人主页完全分离（主页保持纯英文，博客单独提供 `EN / 中` 语言切换）。支持按语言过滤文章与标签计数、实时搜索、文章列表/年份归档切换、双语文章互通跳转（`translation_id`）、右侧悬浮目录（自动提取 `##`/`###` 标题）、顶部阅读进度条、MathJax 3 数学公式和代码块一键复制。

---

## 目录与内容存放说明

| 路径 | 说明 |
| :--- | :--- |
| `_config.yml` | 站点全局配置、左侧个人资料（`author.*`）、博客固定链接与插件配置 |
| `_pages/about.md` | **主页正文内容**：About、研究兴趣色块、News、Internships、Education、Honors |
| `_posts/` | **所有博客文章**（英文：`YYYY-MM-DD-slug.md`；中文：`YYYY-MM-DD-slug-zh.md`） |
| `images/blog/<slug>/` | **博客配图推荐存放目录**（文章内用 `/images/blog/<slug>/xxx.png` 引用） |
| `_data/projects.yml` | 主页 Projects 展示的项目数据 |
| `_data/publications.yml` | 主页 Publications 论文数据（当前为空数组 `[]`，填入论文后自动切换为卡片 + BibTeX） |
| `_sass/slate/` | 墨青灰主题全部模块化样式文件（由 `assets/css/main.scss` 统一引入） |
| `assets/js/` | `theme-switch.js`（深浅切换）、`ambient-fx.js`（时令/星空画布）、`site.js`（复制邮箱、博客中英切换与筛选、文章目录与代码复制） |

---

## 如何发布一篇新博客（含 AI 对话直接代发约定）

后续如果你在其他对话中直接把写好的 Markdown 草稿发给 AI 助手，按以下规范放入即可自动上线：

1. 在 `_posts/` 下新建文件（slug 始终使用小写英文与连字符）：
   - **纯中文文章：** `YYYY-MM-DD-english-slug-zh.md`（设置 `lang: zh`）
   - **纯英文文章：** `YYYY-MM-DD-english-slug.md`（设置 `lang: en`）
   - **中英双语文章：** 同时建上述两个文件，并在两者 Front Matter 中填写**相同的 `translation_id`**，文章页顶部和导航栏 `EN / 中` 就会自动联动跳转。
2. 文件顶部加入 Front Matter：

```yaml
---
layout: post
lang: zh                      # "zh" 或 "en"
translation_id: my-post-slug  # 可选：中英双语版本填写相同 ID 即自动关联
title: "文章标题"
date: 2026-12-30 12:00:00 +0800
tags:
  - AI Infra
  - AI Agents
summary: "1–2 句简介，用于 /blog/ 列表卡片预览和 SEO 描述。"
math: true
---
```

3. 若文章包含图片，统一放到 `images/blog/<short-english-slug>/` 目录下，在 Markdown 中使用 `/images/blog/<short-english-slug>/图名.png` 引用。
4. 本地执行 `bundle exec jekyll build`（或系统 Ruby 版本不同时执行 `JEKYLL_NO_BUNDLER_REQUIRE=true jekyll build`）验证无报错后，提交并推送到 `main` 分支，GitHub Actions 会自动构建并部署到 `https://zhidongzhang.top/blog/`。

更多关于添加论文（`_data/publications.yml`）、本地调试与 SCSS 兼容性说明，请见英文 [README.md](../README.md)。