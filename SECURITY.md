# Security

For a suspected vulnerability, use this repository's **Security → Report a vulnerability** if available. If private reporting is unavailable, ask the maintainer in a public issue for a private channel, without including the sensitive details.

Please provide the affected commit or release, a minimal safe reproduction and the expected behavior privately. Redact secrets, device identifiers, personal paths, private models, logs and screenshots. Do not attach third-party material you cannot redistribute.

## Local use

- Keep the workshop on loopback. Serve only the static output on public hosts.
- Review contributions before running code. Import only data packages from trusted sources. Verify release checksums before installing an offline package.
- Never share a GitHub token, Cloudflare credential, local library or browser session in an issue or pull request.
- Changes to paths, archives, network requests, the renderer, workflows or permissions deserve explicit review.

## 安全问题

请优先使用本仓库 **Security → Report a vulnerability** 私下报告漏洞。如果入口不可用，请先在公开 Issue 里向维护者索要私下沟通渠道，暂时省略漏洞细节。

请私下提供受影响的提交或版本、安全的最小复现步骤和预期行为。先移除凭据、设备标识、个人路径和私有模型，对日志和截图做脱敏处理。不要附上无权分发的第三方资料。

- 本机工坊只监听回环地址。公开部署仅使用静态产物。
- 执行贡献代码前先审查。只导入可信来源的数据包，离线安装前核对发布页校验值。
- 不要在 Issue 或 PR 中公开令牌、云平台凭据、浏览器会话或本机模型库。
- 涉及文件路径、压缩包、网络访问、渲染器、工作流或权限的变更需要重点审查。
