---
name: notebooklm
description: Expert guide for using Google NotebookLM CLI (nlm command). Create research notebooks, add sources (URLs, YouTube, text, files, Google Drive), generate AI-powered content (podcasts, videos, reports, quizzes, flashcards, mind maps, slides, infographics), perform deep research, and chat with sources. Use when users mention NotebookLM, research automation, podcast generation, or content creation from sources.
---

# NotebookLM CLI Skill

Expert guide for using NotebookLM CLI (`nlm` command) in Claraverse.

## ⚠️ CRITICAL: How to Use This Skill

**YOU MUST USE THE CLI COMMANDS VIA SHELL/BASH**

When a user asks about NotebookLM operations:

1. **DO** use shell commands with the `nlm` CLI
2. **DO** set environment variables before running commands
3. **DO** use the helper script when available

### Environment Setup (REQUIRED)

Before running any `nlm` command, set these environment variables:

```bash
export PATH="$PATH:/c/Users/LEADER/AppData/Roaming/Python/Python314/Scripts"
export PYTHONIOENCODING="utf-8"
```

Or use PowerShell:
```powershell
$env:PATH += ";C:\Users\LEADER\AppData\Roaming\Python\Python314\Scripts"
$env:PYTHONIOENCODING = "utf-8"
```

### Example: List Notebooks

✅ CORRECT - Using CLI:
```bash
export PATH="$PATH:/c/Users/LEADER/AppData/Roaming/Python/Python314/Scripts"
export PYTHONIOENCODING="utf-8"
nlm notebook list
```

✅ CORRECT - Using Helper Script:
```powershell
./scripts/notebooklm-helper.ps1 list-notebooks
```

### Helper Script Available

A PowerShell helper script is available at `scripts/notebooklm-helper.ps1` with simplified commands:

- `list-notebooks` - List all notebooks
- `create-notebook "Title"` - Create a notebook
- `research "query"` - Start research
- `create-audio <notebook-id>` - Generate podcast
- `status <notebook-id>` - Check generation status

## Overview

This skill provides comprehensive knowledge about using Google NotebookLM through the `nlm` CLI. NotebookLM allows AI agents to create research notebooks, add sources, generate AI-powered content (podcasts, videos, reports), and perform deep research.

## CLI Commands Reference

### Authentication

```bash
# Authenticate (opens browser)
nlm login

# Check authentication status
nlm login --check

# Use a named profile
nlm login --profile work
```

### Notebooks

```bash
# List all notebooks
nlm notebook list

# Create a new notebook
nlm notebook create "My Research Project"

# Get notebook details
nlm notebook get <notebook-id>

# Get AI summary of notebook
nlm notebook describe <notebook-id>

# Rename a notebook
nlm notebook rename <notebook-id> "New Title"

# Delete a notebook (requires confirmation)
nlm notebook delete <notebook-id> --confirm

# Query a notebook
nlm notebook query <notebook-id> "What are the key findings?"
```

### Sources

```bash
# Add a URL source
nlm source add <notebook-id> --url "https://example.com/article"

# Add a URL and wait for processing
nlm source add <notebook-id> --url "https://example.com" --wait

# Add text content
nlm source add <notebook-id> --text "My notes" --title "Notes"

# Add a local file (PDF, TXT, audio)
nlm source add <notebook-id> --file "/path/to/document.pdf"

# Add a Google Drive document
nlm source add <notebook-id> --drive <document-id> --type doc

# List sources with Drive freshness
nlm source list-drive <notebook-id>

# Sync stale Drive sources
nlm source sync <notebook-id> --confirm

# Delete a source
nlm source delete <source-id> --confirm

# Get source content
nlm source content <source-id>

# Get AI summary of source
nlm source describe <source-id>
```

### Research

```bash
# Start fast research (~30s, ~10 sources)
nlm research start "AI trends 2026" --notebook-id <id> --mode fast

# Start deep research (~5min, ~40 sources)
nlm research start "quantum computing" --notebook-id <id> --mode deep

# Search Google Drive
nlm research start "roadmap" --notebook-id <id> --source drive

# Check research status
nlm research status <notebook-id>

# Import discovered sources
nlm research import <notebook-id> <task-id>
```

### Studio Content Generation

```bash
# Create audio podcast
nlm audio create <notebook-id> --format deep_dive --confirm

# Create video overview
nlm video create <notebook-id> --format explainer --confirm

# Create report
nlm report create <notebook-id> --format "Briefing Doc" --confirm

# Create quiz
nlm quiz create <notebook-id> --count 10 --difficulty medium --confirm

# Create flashcards
nlm flashcards create <notebook-id> --difficulty hard --confirm

# Create mind map
nlm mindmap create <notebook-id> --confirm

# Create slides
nlm slides create <notebook-id> --format detailed_deck --confirm

# Create infographic
nlm infographic create <notebook-id> --orientation landscape --confirm

# Check generation status
nlm studio status <notebook-id>

# Delete an artifact
nlm studio delete <notebook-id> <artifact-id> --confirm
```

### Download

```bash
# Download audio podcast
nlm download audio <notebook-id> <artifact-id> --output podcast.mp3

# Download video
nlm download video <notebook-id> <artifact-id> --output video.mp4

# Download report
nlm download report <notebook-id> <artifact-id> --output report.md

# Download quiz (JSON format)
nlm download quiz <notebook-id> <artifact-id> --format json

# Download flashcards (HTML format)
nlm download flashcards <notebook-id> <artifact-id> --format html
```

### Sharing

```bash
# Check sharing status
nlm share status <notebook-id>

# Enable public link
nlm share public <notebook-id>

# Disable public link
nlm share private <notebook-id>

# Invite collaborator
nlm share invite <notebook-id> user@example.com --role editor
```

### Chat Configuration

```bash
# Configure chat behavior
nlm chat configure <notebook-id> --goal learning_guide --response-length longer
```

### System

```bash
# Check version
nlm --version

# Diagnose issues
nlm doctor

# Get comprehensive AI documentation
nlm --ai
```

## Core Capabilities

### 1. Notebook Management
- Create, list, rename, and delete notebooks
- Get notebook details and AI-generated summaries
- Manage notebook sharing and collaboration

### 2. Source Management
- Add sources from URLs, text, files, or Google Drive
- List and sync Google Drive sources
- Get source content and AI summaries
- Delete sources

### 3. Research & Discovery
- Fast research (~30s, ~10 sources)
- Deep research (~5min, ~40 sources)
- Google Drive search
- Import discovered sources

### 4. Studio Content Generation
- Audio podcasts (deep dive, brief, critique, debate)
- Video overviews (explainer, brief)
- Reports (Briefing Doc, Study Guide, Blog Post)
- Flashcards and quizzes
- Infographics and mind maps
- Slide decks

### 5. AI Chat & Analysis
- Query notebooks with natural language
- Configure chat behavior (goal, response length)
- Get AI-powered insights from sources

## MCP Tools Available

### Notebooks
- `notebook_list` - List all notebooks
- `notebook_create` - Create a new notebook
- `notebook_get` - Get notebook details
- `notebook_describe` - Get AI summary of notebook
- `notebook_rename` - Rename a notebook
- `notebook_delete` - Delete a notebook (requires confirmation)

### Sources
- `source_add` - Add source (URL, text, file, Drive)
- `source_list_drive` - List sources with Drive freshness
- `source_sync_drive` - Sync stale Drive sources
- `source_delete` - Delete a source
- `source_describe` - Get AI summary of source
- `source_get_content` - Get raw source content

### Research
- `research_start` - Start web/Drive research
- `research_status` - Poll research progress
- `research_import` - Import discovered sources

### Studio
- `studio_create` - Create any studio artifact
- `studio_status` - Check generation status
- `studio_delete` - Delete an artifact

### Download
- `download_artifact` - Download generated content

### Sharing
- `notebook_share_status` - Get sharing settings
- `notebook_share_public` - Enable/disable public link
- `notebook_share_invite` - Invite collaborators

### Chat
- `notebook_query` - Ask questions about notebook
- `chat_configure` - Configure chat behavior

### Notes
- `note` - Manage notes (create, list, update, delete)

### Export
- `export_artifact` - Export to Google Docs/Sheets

### System
- `refresh_auth` - Refresh authentication tokens
- `server_info` - Get server version info

## Usage Patterns

### Creating a Research Notebook

```
1. Create notebook: notebook_create("AI Research")
2. Add sources: source_add(notebook_id, url="https://...")
3. Generate content: studio_create(notebook_id, "audio")
4. Download: download_artifact(notebook_id, artifact_id)
```

### Deep Research Workflow

```
1. Start research: research_start("quantum computing", mode="deep")
2. Poll status: research_status(notebook_id)
3. Import sources: research_import(notebook_id, task_id)
4. Generate report: studio_create(notebook_id, "report")
```

### Collaborative Notebook

```
1. Create notebook: notebook_create("Team Project")
2. Add sources: source_add(notebook_id, ...)
3. Enable sharing: notebook_share_public(notebook_id)
4. Invite team: notebook_share_invite(notebook_id, "user@example.com", "editor")
```

## Best Practices

### Source Management
- Use `source_add` with `wait=True` for immediate processing
- Check Drive source freshness with `source_list_drive`
- Sync stale sources before generating content

### Content Generation
- Always use `confirm=True` for studio operations
- Poll `studio_status` to get download URLs
- Use appropriate formats for each content type

### Research
- Use `fast` mode for quick overviews
- Use `deep` mode for comprehensive research
- Poll `research_status` with appropriate intervals

### Authentication
- Tokens auto-refresh on expiration
- Call `refresh_auth` if manual refresh needed
- Re-authenticate with `nlm login` if fully expired

## Common Workflows

### 1. Create Podcast from Web Research

```typescript
// Start research
const research = await research_start({
  query: "AI trends 2026",
  mode: "fast"
});

// Wait for completion
const status = await research_status({
  notebook_id: research.notebook_id,
  max_wait: 300
});

// Import sources
await research_import({
  notebook_id: research.notebook_id,
  task_id: status.task_id
});

// Generate podcast
await studio_create({
  notebook_id: research.notebook_id,
  artifact_type: "audio",
  audio_format: "deep_dive",
  confirm: true
});

// Check status and download
const studioStatus = await studio_status({
  notebook_id: research.notebook_id
});
```

### 2. Create Study Materials

```typescript
// Create notebook
const notebook = await notebook_create({
  title: "Machine Learning Course"
});

// Add sources
await source_add({
  notebook_id: notebook.notebook_id,
  source_type: "url",
  url: "https://course-materials.com"
});

// Generate flashcards
await studio_create({
  notebook_id: notebook.notebook_id,
  artifact_type: "flashcards",
  difficulty: "medium",
  confirm: true
});

// Generate quiz
await studio_create({
  notebook_id: notebook.notebook_id,
  artifact_type: "quiz",
  question_count: 10,
  difficulty: "medium",
  confirm: true
});
```

### 3. Analyze Documents

```typescript
// Create notebook
const notebook = await notebook_create({
  title: "Document Analysis"
});

// Add PDF file
await source_add({
  notebook_id: notebook.notebook_id,
  source_type: "file",
  file_path: "/path/to/document.pdf",
  wait: true
});

// Query the document
const answer = await notebook_query({
  notebook_id: notebook.notebook_id,
  query: "What are the key findings?"
});

// Generate report
await studio_create({
  notebook_id: notebook.notebook_id,
  artifact_type: "report",
  report_format: "Briefing Doc",
  confirm: true
});
```

## Error Handling

### Common Issues

1. **Authentication Expired**
   - Symptom: 401 errors
   - Solution: Run `nlm login` or call `refresh_auth()`

2. **Source Processing**
   - Symptom: Source not ready
   - Solution: Use `wait=True` or poll status

3. **Rate Limits**
   - Symptom: 429 errors
   - Solution: Wait and retry, ~50 queries/day limit

4. **Encoding Issues (Windows)**
   - Symptom: Unicode errors
   - Solution: Set `PYTHONIOENCODING=utf-8`

## Integration with Claraverse

### Architecture

```
Claraverse UI (React)
    ↓
Agent Backend (Node.js)
    ↓
MCP Client
    ↓
NotebookLM MCP Server
    ↓
NotebookLM API
```

### Configuration

MCP server is configured in `.kiro/settings/mcp.json`:

```json
{
  "mcpServers": {
    "notebooklm-mcp": {
      "command": "notebooklm-mcp.exe",
      "disabled": false,
      "autoApprove": [],
      "env": {
        "PYTHONIOENCODING": "utf-8"
      }
    }
  }
}
```

### Helper Script

Use `scripts/notebooklm-helper.ps1` for quick CLI access:

```powershell
# List notebooks
.\scripts\notebooklm-helper.ps1 list-notebooks

# Create notebook
.\scripts\notebooklm-helper.ps1 create-notebook "My Project"

# Start research
.\scripts\notebooklm-helper.ps1 research "AI trends"
```

## Limitations

- **Rate Limits**: Free tier ~50 queries/day
- **Cookie Expiration**: Re-auth every 2-4 weeks
- **Unofficial API**: May change without notice
- **Processing Time**: Studio content takes time to generate

## Resources

- [Full Documentation](../docs/NOTEBOOKLM_INTEGRATION.md)
- [CLI Guide](https://github.com/jacob-bd/notebooklm-mcp-cli/blob/main/docs/CLI_GUIDE.md)
- [MCP Guide](https://github.com/jacob-bd/notebooklm-mcp-cli/blob/main/docs/MCP_GUIDE.md)
- [GitHub Repository](https://github.com/jacob-bd/notebooklm-mcp-cli)

## Quick Reference

### CLI Commands

```bash
nlm login                              # Authenticate
nlm notebook list                      # List notebooks
nlm notebook create "Title"            # Create notebook
nlm source add <id> --url "..."        # Add URL
nlm research start "query"             # Start research
nlm studio create <id> --type audio    # Create podcast
nlm download audio <id> <artifact>     # Download
nlm share public <id>                  # Share publicly
```

### MCP Tool Categories

- **Management**: notebook_*, source_*
- **Research**: research_*
- **Generation**: studio_*
- **Download**: download_artifact
- **Sharing**: notebook_share_*
- **Analysis**: notebook_query, chat_configure
- **System**: refresh_auth, server_info

## Tips for AI Agents

1. **Always check authentication** before operations
2. **Use wait=True** when adding sources for immediate use
3. **Poll studio_status** to get download URLs
4. **Confirm destructive operations** (delete, etc.)
5. **Handle rate limits** gracefully
6. **Use appropriate research mode** (fast vs deep)
7. **Configure chat** for better responses
8. **Sync Drive sources** before generating content
9. **Export to Docs/Sheets** for collaboration
10. **Check server_info** for updates

## Example Conversations

**User**: "Create a podcast about quantum computing"

**Agent**:
1. Create notebook: "Quantum Computing Research"
2. Start deep research on "quantum computing"
3. Wait for research completion
4. Import top sources
5. Generate audio podcast (deep_dive format)
6. Poll status and provide download link

**User**: "Analyze this PDF and create study materials"

**Agent**:
1. Create notebook: "Study Materials"
2. Add PDF file as source (wait for processing)
3. Generate flashcards (medium difficulty)
4. Generate quiz (10 questions)
5. Create study guide report
6. Provide access to all materials

**User**: "Share my research notebook with my team"

**Agent**:
1. Get notebook ID
2. Enable public link
3. Invite team members as editors
4. Provide sharing status and links


## Complete Workflow Examples

### Workflow 1: Create Research Podcast

```bash
# Step 1: Set environment
export PATH="$PATH:/c/Users/LEADER/AppData/Roaming/Python/Python314/Scripts"
export PYTHONIOENCODING="utf-8"

# Step 2: Create notebook
nlm notebook create "AI Trends 2026"
# Save the notebook-id from output

# Step 3: Start deep research
nlm research start "artificial intelligence trends 2026" --notebook-id <id> --mode deep

# Step 4: Wait and check status
nlm research status <notebook-id>

# Step 5: Import sources when complete
nlm research import <notebook-id> <task-id>

# Step 6: Generate podcast
nlm audio create <notebook-id> --format deep_dive --confirm

# Step 7: Check generation status
nlm studio status <notebook-id>

# Step 8: Download when ready
nlm download audio <notebook-id> <artifact-id> --output ai-trends-podcast.mp3
```

### Workflow 2: Analyze Document

```bash
# Step 1: Set environment
export PATH="$PATH:/c/Users/LEADER/AppData/Roaming/Python/Python314/Scripts"
export PYTHONIOENCODING="utf-8"

# Step 2: Create notebook
nlm notebook create "Document Analysis"

# Step 3: Add PDF file (wait for processing)
nlm source add <notebook-id> --file "/path/to/document.pdf" --wait

# Step 4: Query the document
nlm notebook query <notebook-id> "What are the key findings?"

# Step 5: Generate briefing doc
nlm report create <notebook-id> --format "Briefing Doc" --confirm

# Step 6: Download report
nlm download report <notebook-id> <artifact-id> --output analysis-report.md
```

### Workflow 3: Create Study Materials

```bash
# Step 1: Set environment
export PATH="$PATH:/c/Users/LEADER/AppData/Roaming/Python/Python314/Scripts"
export PYTHONIOENCODING="utf-8"

# Step 2: Create notebook
nlm notebook create "Machine Learning Course"

# Step 3: Add course materials
nlm source add <notebook-id> --url "https://course-materials.com"

# Step 4: Generate flashcards
nlm flashcards create <notebook-id> --difficulty medium --confirm

# Step 5: Generate quiz
nlm quiz create <notebook-id> --count 10 --difficulty medium --confirm

# Step 6: Create study guide
nlm report create <notebook-id> --format "Study Guide" --confirm

# Step 7: Check status and download all
nlm studio status <notebook-id>
nlm download flashcards <notebook-id> <flashcard-id> --format html
nlm download quiz <notebook-id> <quiz-id> --format html
nlm download report <notebook-id> <report-id> --output study-guide.md
```

## Best Practices

1. **Always set environment variables first**
   ```bash
   export PATH="$PATH:/c/Users/LEADER/AppData/Roaming/Python/Python314/Scripts"
   export PYTHONIOENCODING="utf-8"
   ```

2. **Check authentication before starting**
   ```bash
   nlm login --check
   ```

3. **Use --wait when adding sources for immediate use**
   ```bash
   nlm source add <id> --url "..." --wait
   ```

4. **Use --confirm for all generation/delete commands**
   ```bash
   nlm audio create <id> --confirm
   ```

5. **Poll status for long operations**
   ```bash
   nlm research status <id>
   nlm studio status <id>
   ```

6. **Save IDs from command outputs**
   - Notebook IDs
   - Task IDs (for research)
   - Artifact IDs (for download)

7. **Use the helper script for simpler commands**
   ```powershell
   ./scripts/notebooklm-helper.ps1 list-notebooks
   ```

## Error Handling

### Authentication Expired
```bash
# Error: "Cookies have expired"
# Solution:
nlm login
```

### Source Not Ready
```bash
# Error: "Source not found"
# Solution: Use --wait or check status
nlm source add <id> --url "..." --wait
```

### Rate Limit Exceeded
```bash
# Error: "Rate limit exceeded"
# Solution: Wait and retry (auto-retried up to 3x)
```

### Generation Timeout
```bash
# Not an error - just takes time
# Solution: Poll status until completed
nlm studio status <notebook-id>
```

### Encoding Issues (Windows)
```bash
# Error: Unicode/encoding errors
# Solution: Set PYTHONIOENCODING
export PYTHONIOENCODING="utf-8"
```

## Limitations

- **Rate limits**: ~50 queries/day (free tier)
- **Cookie expiration**: 2-4 weeks (requires re-authentication)
- **Unofficial API**: May change without notice
- **Processing time**: Audio/video 1-5 minutes, reports 30-60 seconds
- **File size limits**: Check NotebookLM documentation

## Tips for AI Agents

1. **Always set PATH and PYTHONIOENCODING** before running nlm commands
2. **Capture and save IDs** from command outputs for subsequent operations
3. **Use --confirm flag** for all generation and delete operations
4. **Poll status** for long-running operations (research, studio)
5. **Handle errors gracefully** and inform user of authentication needs
6. **Use the helper script** when available for simpler syntax
7. **Check authentication first** with `nlm login --check`
8. **Wait for processing** when adding sources that will be immediately queried

## Resources

- Full CLI documentation: Run `nlm --ai` for comprehensive guide
- Helper script: `scripts/notebooklm-helper.ps1`
- Integration guide: `docs/NOTEBOOKLM_INTEGRATION.md`
- Setup guide: `NOTEBOOKLM_SETUP.md`
- Quick fix guide: `QUICK_FIX_GUIDE.md`
