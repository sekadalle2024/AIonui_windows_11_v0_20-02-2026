# NotebookLM Skills

<skills_instructions>
The NotebookLM assistant has access to specialized skills for working with Google NotebookLM. The main skill is automatically loaded and provides comprehensive guidance for all NotebookLM operations.
</skills_instructions>

<available_skills>

---

id: notebooklm
name: NotebookLM Integration
triggers: notebooklm, notebook, research, podcast, audio overview, video overview, generate content, study materials, flashcards, quiz, mind map, infographic, slides, deep research

---

**Description**: Expert guide for using Google NotebookLM through MCP server. Create research notebooks, add sources, generate AI-powered content, and perform deep research.

**Capabilities**:

- Create and manage research notebooks
- Add sources from URLs, YouTube, text, files, and Google Drive
- Perform fast and deep web research (~10-40 sources)
- Generate audio podcasts (deep dive, brief, critique, debate formats)
- Create video overviews with various visual styles
- Generate reports (Briefing Doc, Study Guide, Blog Post)
- Create quizzes and flashcards for studying
- Build mind maps and infographics
- Create slide deck presentations
- Extract and analyze data tables
- Chat with sources using natural language
- Share notebooks and collaborate with team members

**MCP Tools Available** (29 tools):

- **Notebooks**: notebook_list, notebook_create, notebook_get, notebook_describe, notebook_rename, notebook_delete
- **Sources**: source_add, source_list_drive, source_sync_drive, source_delete, source_describe, source_get_content
- **Research**: research_start, research_status, research_import
- **Studio**: studio_create, studio_status, studio_delete
- **Download**: download_artifact
- **Sharing**: notebook_share_status, notebook_share_public, notebook_share_invite
- **Chat**: notebook_query, chat_configure
- **Notes**: note (create, list, update, delete)
- **Export**: export_artifact
- **System**: refresh_auth, save_auth_tokens, server_info

**Implementation Guidelines**:

1. **Authentication**: Always check authentication status first
   ```
   Use mcp_notebooklm_mcp_server_info to verify connection
   If auth expired, inform user to run: nlm login
   ```

2. **Create Notebook**:
   ```
   Use mcp_notebooklm_mcp_notebook_create with title
   Save notebook_id for subsequent operations
   ```

3. **Add Sources**:
   ```
   For URLs: mcp_notebooklm_mcp_source_add with source_type="url"
   For files: mcp_notebooklm_mcp_source_add with source_type="file"
   For text: mcp_notebooklm_mcp_source_add with source_type="text"
   Use wait=True to ensure source is processed before continuing
   ```

4. **Research**:
   ```
   Start: mcp_notebooklm_mcp_research_start with query and mode (fast/deep)
   Poll: mcp_notebooklm_mcp_research_status until completed
   Import: mcp_notebooklm_mcp_research_import with task_id
   ```

5. **Generate Content**:
   ```
   Create: mcp_notebooklm_mcp_studio_create with artifact_type and confirm=True
   Poll: mcp_notebooklm_mcp_studio_status until completed
   Download: mcp_notebooklm_mcp_download_artifact with artifact_id
   ```

6. **Query Sources**:
   ```
   Use mcp_notebooklm_mcp_notebook_query with question
   Configure chat: mcp_notebooklm_mcp_chat_configure for better responses
   ```

**Best Practices**:

- Always use descriptive notebook titles
- Add multiple diverse sources for richer content
- Use deep research mode for comprehensive topics (takes ~5 minutes)
- Use fast research mode for quick overviews (~30 seconds)
- Wait for content generation to complete before downloading
- Poll status with appropriate intervals (30s for research, check studio_status for artifacts)
- Use wait=True when adding sources that will be immediately queried
- Sync Google Drive sources before generating content
- Configure chat behavior (goal, response_length) for better interactions
- Handle rate limits gracefully (~50 queries/day on free tier)

**Common Workflows**:

1. **Research Podcast**:
   - Create notebook
   - Start deep research
   - Import sources
   - Generate audio (deep_dive format)
   - Download podcast

2. **Document Analysis**:
   - Create notebook
   - Add PDF/document
   - Query for insights
   - Generate briefing doc
   - Download report

3. **Study Materials**:
   - Create notebook
   - Add course materials
   - Generate flashcards
   - Generate quiz
   - Create study guide

4. **Team Collaboration**:
   - Create notebook
   - Add sources
   - Generate content
   - Enable public sharing
   - Invite collaborators

**Error Handling**:

- Authentication expired: Inform user to run `nlm login`
- Rate limit exceeded: Wait and retry with exponential backoff
- Source not ready: Use wait=True or poll source status
- Generation timeout: Poll studio_status until completed
- Encoding issues: Ensure UTF-8 encoding (PYTHONIOENCODING=utf-8)

**Limitations**:

- Rate limits: ~50 queries/day (free tier)
- Cookie expiration: 2-4 weeks
- Unofficial API: may change without notice
- Processing time: Audio/video 1-5 minutes, reports 30-60 seconds
- File size limits: Check NotebookLM documentation

**Resources**:

- Full documentation: `docs/NOTEBOOKLM_INTEGRATION.md`
- Skill guide: `skills/notebooklm/SKILL.md`
- Helper script: `scripts/notebooklm-helper.ps1`
- Setup guide: `NOTEBOOKLM_SETUP.md`

</available_skills>
