---
layout: post
title: "Welcome to My Research Blog: Notes on AI Infra, Agents, and Writing"
date: 2026-12-28 12:00:00 +0800
tags:
  - AI Agents
  - AI Infra
  - Notes
summary: "A short starter post explaining why I keep an independent blog alongside my academic homepage, plus a quick reference for math equations, code blocks, and TOC formatting."
math: true
---

This blog is a dedicated space — separate from my personal profile — for longer technical notes, paper readings, and engineering takeaways on **AI Agents**, **AI Infra**, **agent post-training**, and **AI Safety**.

Writing forces clarity. Whenever an idea from an experiment, a system bottleneck, or a paper reading feels worth revisiting months later, I will distill it into a self-contained note here.

## What I Plan to Write About

My current explorations sit at the intersection of **systems efficiency** and **reliable agent behavior**:

- **AI Infra**: Serving and post-training infrastructure, rollout throughput, KV-cache management, and tooling that makes agentic experimentation faster and cheaper.
- **Agent Post-Training**: Moving beyond prompt engineering toward trajectory-level supervision, verifiable rewards, and multi-turn tool-use reliability.
- **AI Safety**: Understanding failure modes in autonomous multi-step execution and building practical evaluation guardrails.

## Formatting Reference (Math, Code, and Structure)

This blog natively supports **LaTeX math (MathJax 3)**, **syntax-highlighted code blocks with one-click copy**, and an **automatic Table of Contents** generated from `##` and `###` headings.

### Mathematical Notation

Inline formulas such as $\pi_\theta(a_t \mid s_t)$ render seamlessly in prose, as do display equations for policy optimization or scoring objectives:

$$
\mathcal{J}(\theta) = \mathbb{E}_{\tau \sim \pi_\theta}\!\left[\sum_{t=1}^{T} r(s_t, a_t) - \beta \, D_{\mathrm{KL}}\!\left(\pi_\theta(\cdot \mid s_t)\,\|\,\pi_{\mathrm{ref}}(\cdot \mid s_t)\right)\right]
$$

### Code Blocks

Fenced code blocks automatically pick up syntax highlighting and a copy button:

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

### Callouts and Tables

> **Tip for future posts:** Drop any Markdown file named `YYYY-MM-DD-your-slug.md` into `_posts/` with `layout: post`, `title`, `date`, `tags`, and `summary` in its YAML front matter. Tag counts, search indexing, archive grouping, reading time, and the RSS feed update automatically on build.

| Front Matter Field | Purpose | Example |
| :--- | :--- | :--- |
| `title` | Post headline | `"Notes on Agent Rollout Infra"` |
| `date` | Publish timestamp (`+0800`) | `2026-12-28 12:00:00 +0800` |
| `tags` | Powers `/blog/` tag filter tabs | `[AI Infra, AI Agents]` |
| `summary` | Shown on `/blog/` cards & SEO | `"Concise 1–2 sentence preview..."` |
| `math` | Enables MathJax rendering | `true` (default for posts) |

Thanks for visiting — more deep dives coming soon.
