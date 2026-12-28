---
layout: post
lang: zh
translation_id: welcome-to-my-blog
title: "欢迎来到我的研究博客：关于 AI Infra、Agents 与写作"
date: 2026-12-28 12:00:00 +0800
tags:
  - AI Agents
  - AI Infra
  - 随笔
summary: "独立研究博客的开篇说明：为什么在学术主页之外单开一个支持中英切换的博客空间，并附带数学公式、代码块与目录排版参考。"
math: true
---

这个博客是一个与个人主页完全分离的独立写作空间，用来沉淀我在 **AI Agents**、**AI Infra**、**Agent 后训练（Post-Training）** 以及 **AI Safety** 方向上的长文技术笔记、论文精读和工程实践复盘。

写作倒逼思考清晰。每当在实验排查、系统瓶颈优化或论文阅读中遇到值得几个月后回头复看的洞见，我都会将其整理成一篇结构完整的笔记放在这里。博客模块独立支持 **EN / 中** 双语切换——点击顶部导航栏的 `EN / 中` 按钮（或文章顶部的语言链接），即可随时在中英文界面与双语文章之间切换。

## 后续计划记录的方向

我目前的探索主要聚焦在**系统效率**与**可靠 Agent 行为**的交叉地带：

- **AI Infra：** 推理服务与后训练基础设施、Rollout 吞吐优化、KV-Cache 管理，以及让 Agentic 实验迭代更快更省的工程工具链。
- **Agent 后训练（Post-Training）：** 超越纯 Prompt Engineering，探索轨迹级监督、可验证奖励（Verifiable Rewards）以及多轮工具调用的稳定性。
- **AI Safety：** 理解自主多步执行中的失效模式，并构建可落地的评测与护栏机制。

## 排版能力参考（公式、代码与结构）

博客原生支持 **LaTeX 数学公式（MathJax 3）**、**带一键复制的语法高亮代码块**、**中英文文章联动切换**，以及由 `##` 和 `###` 标题自动生成的**右侧悬浮目录**。

### 数学公式

行内公式如 $\pi_\theta(a_t \mid s_t)$ 可以自然融入正文，块级公式同样完整支持（例如策略优化目标函数）：

$$
\mathcal{J}(\theta) = \mathbb{E}_{\tau \sim \pi_\theta}\!\left[\sum_{t=1}^{T} r(s_t, a_t) - \beta \, D_{\mathrm{KL}}\!\left(\pi_\theta(\cdot \mid s_t)\,\|\,\pi_{\mathrm{ref}}(\cdot \mid s_t)\right)\right]
$$

### 代码块与一键复制

使用 Markdown 围栏代码块即可自动获得墨青灰主题的语法高亮与右上角复制按钮：

```python
from dataclasses import dataclass

@dataclass
class AgentStep:
    observation: str
    thought: str
    tool_call: str
    reward: float = 0.0

def trajectory_return(steps: list[AgentStep], gamma: float = 0.99) -> float:
    total = 0.0
    for step in reversed(steps):
        total = step.reward + gamma * total
    return total
```

### 提示框与 Front Matter 字段

> **发新文章小贴士：** 在 `_posts/` 下新建 `YYYY-MM-DD-english-slug.md`（中文文章可加 `-zh` 后缀）并标明 `lang: zh` 或 `lang: en`。如果同一篇文章同时有中英两个版本，只需在两份文件中填写相同的 `translation_id`，系统就会自动关联它们。

| Front Matter 字段 | 作用 | 示例 |
| :--- | :--- | :--- |
| `lang` | 文章语言（`zh` 或 `en`） | `zh` |
| `translation_id` | 关联同一文章的中英双语版本（可选） | `welcome-to-my-blog` |
| `title` | 文章标题 | `"Agent Rollout 基础设施笔记"` |
| `date` | 发布时间（`+0800`） | `2026-12-28 12:00:00 +0800` |
| `tags` | 用于 `/blog/` 标签筛选栏 | `[AI Infra, AI Agents]` |
| `summary` | 展示在 `/blog/` 列表卡片与 SEO | `"一两句话概括本文核心内容..."` |
| `math` | 是否启用 MathJax 公式渲染 | `true`（文章默认开启） |

感谢来访，更多深度技术笔记敬请期待。
