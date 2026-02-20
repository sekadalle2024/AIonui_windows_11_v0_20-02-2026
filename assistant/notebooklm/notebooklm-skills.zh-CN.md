# NotebookLM 技能

<skills_instructions>
NotebookLM 助手可以访问用于处理 Google NotebookLM 的专业技能。主要技能会自动加载，并为所有 NotebookLM 操作提供全面指导。
</skills_instructions>

<available_skills>

---

id: notebooklm
name: NotebookLM 集成
triggers: notebooklm, notebook, 笔记本, 研究, 播客, 音频概览, 视频概览, 生成内容, 学习材料, 抽认卡, 测验, 思维导图, 信息图表, 幻灯片, 深度研究

---

**描述**：通过 MCP 服务器使用 Google NotebookLM 的专家指南。创建研究笔记本、添加来源、生成 AI 驱动的内容并执行深度研究。

**功能**：

- 创建和管理研究笔记本
- 从 URL、YouTube、文本、文件和 Google Drive 添加来源
- 执行快速和深度网络研究（约 10-40 个来源）
- 生成音频播客（深度探讨、简要、评论、辩论格式）
- 创建具有各种视觉风格的视频概览
- 生成报告（简报文档、学习指南、博客文章）
- 创建用于学习的测验和抽认卡
- 构建思维导图和信息图表
- 创建幻灯片演示文稿
- 提取和分析数据表
- 使用自然语言与来源对话
- 分享笔记本并与团队成员协作

**可用的 MCP 工具**（29 个工具）：

- **笔记本**：notebook_list、notebook_create、notebook_get、notebook_describe、notebook_rename、notebook_delete
- **来源**：source_add、source_list_drive、source_sync_drive、source_delete、source_describe、source_get_content
- **研究**：research_start、research_status、research_import
- **工作室**：studio_create、studio_status、studio_delete
- **下载**：download_artifact
- **分享**：notebook_share_status、notebook_share_public、notebook_share_invite
- **聊天**：notebook_query、chat_configure
- **笔记**：note（创建、列表、更新、删除）
- **导出**：export_artifact
- **系统**：refresh_auth、save_auth_tokens、server_info

**实施指南**：

1. **身份验证**：始终先检查身份验证状态
2. **创建笔记本**：使用 notebook_create 并保存 notebook_id
3. **添加来源**：根据类型使用 source_add（url/file/text）
4. **研究**：启动研究、轮询状态、导入来源
5. **生成内容**：创建工件、轮询状态、下载
6. **查询来源**：使用 notebook_query 提问

**最佳实践**：

- 使用描述性的笔记本标题
- 添加多个不同的来源以获得更丰富的内容
- 对综合性主题使用深度研究模式（约 5 分钟）
- 对快速概览使用快速研究模式（约 30 秒）
- 在下载之前等待内容生成完成
- 使用适当的轮询间隔
- 添加将立即查询的来源时使用 wait=True
- 在生成内容之前同步 Google Drive 来源
- 配置聊天行为以获得更好的交互
- 优雅地处理速率限制

**常见工作流程**：

1. **研究播客**：创建笔记本 → 深度研究 → 导入来源 → 生成音频 → 下载
2. **文档分析**：创建笔记本 → 添加文档 → 查询见解 → 生成报告 → 下载
3. **学习材料**：创建笔记本 → 添加材料 → 生成抽认卡和测验 → 下载
4. **团队协作**：创建笔记本 → 添加来源 → 生成内容 → 启用分享 → 邀请协作者

**错误处理**：

- 身份验证过期：通知用户运行 `nlm login`
- 超出速率限制：等待并使用指数退避重试
- 来源未就绪：使用 wait=True 或轮询来源状态
- 生成超时：轮询 studio_status 直到完成
- 编码问题：确保 UTF-8 编码

**限制**：

- 速率限制：每天约 50 次查询（免费层）
- Cookie 过期：2-4 周
- 非官方 API：可能会在没有通知的情况下更改
- 处理时间：音频/视频 1-5 分钟，报告 30-60 秒

**资源**：

- 完整文档：`docs/NOTEBOOKLM_INTEGRATION.md`
- 技能指南：`skills/notebooklm/SKILL.md`
- 辅助脚本：`scripts/notebooklm-helper.ps1`
- 设置指南：`NOTEBOOKLM_SETUP.md`

</available_skills>
