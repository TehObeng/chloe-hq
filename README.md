# Chloe HQ

> [English](./README.en.md)

> 面向私有 OpenClaw 部署的温暖型指挥中心，保留办公室场景的情绪价值，同时把产品重心拉到 Mission Control。

**Chloe HQ** 基于 OpenClaw Office 进行首轮品牌化改造，适合当前单 owner 私有使用，也为未来多 Agent 团队扩展预留方向。

## 本次改造重点

- 主品牌文案改为 **Chloe HQ** / **Mission Control**
- 新增 Chloe 风格配色，主打柔和薰衣草、奶油白、暖金色
- 办公区命名更新为：
  - **指挥中心**
  - **战略会议室**
  - **自动化工位**
  - **Chloe 休闲厅**
- Agent 头像颜色更柔和，更像可爱的小成员
- 文档改为优先支持 **Tailscale 私有部署**，并保留 OpenClaw 原始 Dashboard 并存方案

## 产品定位

- **Chloe** = CEO / Boss
- **你** = Owner
- **Agents** = 可爱的小运营团队，负责会话、自动化、消息活动、日志与执行
- **优先级** = 先把 Mission Control 做顺，再保留办公室场景作为系统“活着”的情绪核心

## 主要界面

### 指挥中心

这里优先查看：

- sessions
- automations
- WhatsApp / Telegram / Gmail activity
- 日志、使用量、技能与渠道状态
- 快捷操作入口

### 办公室场景

办公室仍然是 Chloe HQ 的情绪中心：

- 小 Agent 在 HQ 分区里活动
- 协作链路可视化
- 会议室聚集行为
- 休闲区 / 接待区更温暖、更有“总部”感

## 快速开始

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

浏览器打开 `http://localhost:5180`。

## 环境变量

见 `.env.example`。

私有远程部署优先看：

- [`GATEWAY-SETUP.md`](./GATEWAY-SETUP.md)
- [`docs/tailscale-vps-deployment.md`](./docs/tailscale-vps-deployment.md)

## 推荐部署方式：Tailscale First

适合当前私有单人使用的推荐结构：

1. OpenClaw Gateway 只提供私网访问
2. VPS 上运行 Chloe HQ
3. 笔记本和手机通过 **Tailscale** 访问 VPS
4. 保留原始 OpenClaw Dashboard 作为管理员界面并存

示例：

```bash
VITE_GATEWAY_URL=ws://100.64.0.10:18789
VITE_GATEWAY_TOKEN=<gateway-token>
```

## 构建

```bash
pnpm build
```

## 说明

底层架构仍然继承 OpenClaw Office，但这次改造已经把它往更个人化、更可部署、更像 Chloe HQ 的方向推进了一步。
