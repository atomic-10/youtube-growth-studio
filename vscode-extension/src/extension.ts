import * as vscode from "vscode";
import * as path from "path";
import * as fs from "fs";
import { spawn, ChildProcess } from "child_process";

interface YGSProject {
  name: string;
  version: string;
  description?: string;
  channels?: string[];
  defaultLanguage?: string;
}

interface VideoConfig {
  title: string;
  description?: string;
  tags?: string[];
  thumbnail?: string;
  privacyStatus?: "private" | "unlisted" | "public";
  publishAt?: string;
  language?: string;
  categoryId?: string;
}

let mcpServerProcess: ChildProcess | null = null;
let outputChannel: vscode.LogOutputChannel;

export function activate(context: vscode.ExtensionContext) {
  outputChannel = vscode.window.createOutputChannel("YouTube Growth Studio", {
    log: true,
  });
  outputChannel.appendLine("YouTube Growth Studio extension activated");

  // Register commands
  const commands = [
    vscode.commands.registerCommand("youtube-growth-studio.openDashboard", () =>
      openDashboard()
    ),
    vscode.commands.registerCommand("youtube-growth-studio.runAgent", () =>
      runAgent()
    ),
    vscode.commands.registerCommand(
      "youtube-growth-studio.runSlashCommand",
      () => runSlashCommand()
    ),
    vscode.commands.registerCommand("youtube-growth-studio.openProjects", () =>
      openProjects()
    ),
    vscode.commands.registerCommand("youtube-growth-studio.openConfig", () =>
      openConfig()
    ),
    vscode.commands.registerCommand(
      "youtube-growth-studio.validateProject",
      (uri?: vscode.Uri) => validateProject(uri)
    ),
    vscode.commands.registerCommand(
      "youtube-growth-studio.runProductionCheck",
      (uri?: vscode.Uri) => runProductionCheck(uri)
    ),
    vscode.commands.registerCommand(
      "youtube-growth-studio.openTroubleshooting",
      () => openTroubleshooting()
    ),
  ];

  commands.forEach((cmd) => context.subscriptions.push(cmd));

  // Register tree view provider for projects
  const projectsProvider = new ProjectsTreeDataProvider();
  vscode.window.registerTreeDataProvider(
    "youtube-growth-studio.projectsView",
    projectsProvider
  );

  // Watch for project files
  const watcher = vscode.workspace.createFileSystemWatcher(
    "**/.ygs-project.json"
  );
  watcher.onDidCreate(() => projectsProvider.refresh());
  watcher.onDidDelete(() => projectsProvider.refresh());
  watcher.onDidChange(() => projectsProvider.refresh());
  context.subscriptions.push(watcher);

  // Auto-validate on save
  if (
    vscode.workspace
      .getConfiguration("youtube-growth-studio")
      .get("autoValidate")
  ) {
    const saveWatcher = vscode.workspace.onDidSaveTextDocument((doc) => {
      if (
        doc.fileName.endsWith(".ygs-project.json") ||
        doc.fileName.endsWith("video-config.json")
      ) {
        validateProject(vscode.Uri.file(doc.fileName));
      }
    });
    context.subscriptions.push(saveWatcher);
  }

  // Start MCP server on activation (optional)
  const config = vscode.workspace.getConfiguration("youtube-growth-studio");
  if (config.get("autoStartMcp")) {
    startMcpServer();
  }

  // Register disposal
  context.subscriptions.push({
    dispose: () => {
      if (mcpServerProcess) {
        mcpServerProcess.kill();
      }
    },
  });
}

export function deactivate() {
  if (mcpServerProcess) {
    mcpServerProcess.kill();
    mcpServerProcess = null;
  }
}

async function openDashboard() {
  const panel = vscode.window.createWebviewPanel(
    "youtube-growth-studio.dashboard",
    "YouTube Growth Studio Dashboard",
    vscode.ViewColumn.One,
    {
      enableScripts: true,
      retainContextWhenHidden: true,
    }
  );

  panel.webview.html = getDashboardHtml();

  panel.webview.onDidReceiveMessage(
    (message) => {
      switch (message.command) {
        case "runAgent":
          runAgent(message.agent);
          break;
        case "runSlashCommand":
          runSlashCommand(message.command);
          break;
        case "openProjects":
          openProjects();
          break;
        case "openConfig":
          openConfig();
          break;
        case "startMcpServer":
          startMcpServer();
          break;
        case "stopMcpServer":
          stopMcpServer();
          break;
      }
    },
    undefined,
    context.subscriptions
  );
}

function getDashboardHtml(): string {
  const agents = [
    "channel-audit",
    "audience-persona",
    "topic-ideation",
    "trend-research",
    "competitor-analysis",
    "keyword-research",
    "outline-architect",
    "script-writer",
    "storyboard-designer",
    "asset-planner",
    "editor-notes",
    "thumbnail-designer",
    "metadata-optimizer",
    "shorts-strategist",
    "localization-coordinator",
    "release-calendar",
    "performance-analyst",
    "ab-test-designer",
    "community-manager",
    "rights-checker",
    "brand-voice",
  ];

  const slashCommands = [
    "ygs:audit",
    "ygs:plan",
    "ygs:research",
    "ygs:script",
    "ygs:storyboard",
    "ygs:assets",
    "ygs:edit",
    "ygs:thumbnail",
    "ygs:package",
    "ygs:shorts",
    "ygs:localize",
    "ygs:schedule",
    "ygs:analyze",
    "ygs:ab-test",
    "ygs:community",
    "ygs:rights",
    "ygs:brand",
    "ygs:validate",
    "ygs:production-check",
    "ygs:troubleshoot",
  ];

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>YouTube Growth Studio Dashboard</title>
  <style>
    body { font-family: var(--vscode-font-family); padding: 20px; color: var(--vscode-foreground); }
    .section { margin-bottom: 30px; }
    .section h2 { border-bottom: 1px solid var(--vscode-panel-border); padding-bottom: 8px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; }
    .card { padding: 16px; border: 1px solid var(--vscode-panel-border); border-radius: 6px; background: var(--vscode-editor-background); cursor: pointer; transition: background 0.2s; }
    .card:hover { background: var(--vscode-list-hoverBackground); }
    .card h3 { margin: 0 0 8px; font-size: 14px; }
    .card p { margin: 0; font-size: 12px; opacity: 0.7; }
    .btn { background: var(--vscode-button-background); color: var(--vscode-button-foreground); border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer; margin-right: 8px; margin-top: 8px; }
    .btn:hover { background: var(--vscode-button-hoverBackground); }
    .status { display: inline-flex; align-items: center; gap: 8px; padding: 8px 12px; border-radius: 4px; margin-bottom: 16px; }
    .status.running { background: var(--vscode-testing-iconPassed); color: var(--vscode-testing-iconPassed); }
    .status.stopped { background: var(--vscode-testing-iconFailed); color: var(--vscode-testing-iconFailed); }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: currentColor; }
  </style>
</head>
<body>
  <h1>🎬 YouTube Growth & Production Studio</h1>

  <div class="section">
    <h2>📊 MCP Server Status</h2>
    <div id="mcpStatus" class="status stopped">
      <span class="dot"></span>
      <span>MCP Server: Stopped</span>
    </div>
    <button class="btn" id="startMcp">Start MCP Server</button>
    <button class="btn" id="stopMcp" disabled>Stop MCP Server</button>
  </div>

  <div class="section">
    <h2>🤖 Specialist Agents (21)</h2>
    <div class="grid" id="agentsGrid">
      ${agents
        .map(
          (agent) => `
        <div class="card" data-agent="${agent}">
          <h3>${agent}</h3>
          <p>Click to run this agent</p>
        </div>
      `
        )
        .join("")}
    </div>
  </div>

  <div class="section">
    <h2>⚡ Slash Commands (32)</h2>
    <div class="grid" id="commandsGrid">
      ${slashCommands
        .map(
          (cmd) => `
        <div class="card" data-command="${cmd}">
          <h3>${cmd}</h3>
          <p>Click to run this command</p>
        </div>
      `
        )
        .join("")}
    </div>
  </div>

  <script>
    const vscode = acquireVsCodeApi();

    document.getElementById('agentsGrid').addEventListener('click', e => {
      const card = e.target.closest('.card');
      if (card && card.dataset.agent) {
        vscode.postMessage({ command: 'runAgent', agent: card.dataset.agent });
      }
    });

    document.getElementById('commandsGrid').addEventListener('click', e => {
      const card = e.target.closest('.card');
      if (card && card.dataset.command) {
        vscode.postMessage({ command: 'runSlashCommand', command: card.dataset.command });
      }
    });

    document.getElementById('startMcp').addEventListener('click', () => {
      vscode.postMessage({ command: 'startMcpServer' });
    });

    document.getElementById('stopMcp').addEventListener('click', () => {
      vscode.postMessage({ command: 'stopMcpServer' });
    });
  </script>
</body>
</html>`;
}

async function runAgent(agentName?: string) {
  if (!agentName) {
    const agents = [
      "channel-audit",
      "audience-persona",
      "topic-ideation",
      "trend-research",
      "competitor-analysis",
      "keyword-research",
      "outline-architect",
      "script-writer",
      "storyboard-designer",
      "asset-planner",
      "editor-notes",
      "thumbnail-designer",
      "metadata-optimizer",
      "shorts-strategist",
      "localization-coordinator",
      "release-calendar",
      "performance-analyst",
      "ab-test-designer",
      "community-manager",
      "rights-checker",
      "brand-voice",
    ];

    agentName = await vscode.window.showQuickPick(agents, {
      placeHolder: "Select a specialist agent to run",
    });
  }

  if (!agentName) return;

  outputChannel.appendLine(`Running agent: ${agentName}`);

  const terminal = vscode.window.createTerminal({
    name: `YGS Agent: ${agentName}`,
    cwd: vscode.workspace.workspaceFolders?.[0].uri.fsPath,
  });

  terminal.show();
  terminal.sendText(`npx claude-code-agent ${agentName}`);
}

async function runSlashCommand(commandName?: string) {
  if (!commandName) {
    const commands = [
      "ygs:audit",
      "ygs:plan",
      "ygs:research",
      "ygs:script",
      "ygs:storyboard",
      "ygs:assets",
      "ygs:edit",
      "ygs:thumbnail",
      "ygs:package",
      "ygs:shorts",
      "ygs:localize",
      "ygs:schedule",
      "ygs:analyze",
      "ygs:ab-test",
      "ygs:community",
      "ygs:rights",
      "ygs:brand",
      "ygs:validate",
      "ygs:production-check",
      "ygs:troubleshoot",
    ];

    commandName = await vscode.window.showQuickPick(commands, {
      placeHolder: "Select a slash command to run",
    });
  }

  if (!commandName) return;

  outputChannel.appendLine(`Running slash command: ${commandName}`);

  const terminal = vscode.window.createTerminal({
    name: `YGS Command: ${commandName}`,
    cwd: vscode.workspace.workspaceFolders?.[0].uri.fsPath,
  });

  terminal.show();
  terminal.sendText(`claude /${commandName}`);
}

async function openProjects() {
  const config = vscode.workspace.getConfiguration("youtube-growth-studio");
  const projectsPath =
    config.get<string>("projectsPath") || "${workspaceFolder}/projects";
  const resolvedPath = vscode.workspace.asRelativePath(projectsPath, false);

  const uri = vscode.Uri.file(
    path.resolve(
      vscode.workspace.workspaceFolders?.[0].uri.fsPath || "",
      projectsPath.replace("${workspaceFolder}", "")
    )
  );

  try {
    await vscode.commands.executeCommand("vscode.openFolder", uri);
  } catch {
    vscode.window.showErrorMessage(
      `Could not open projects folder: ${uri.fsPath}`
    );
  }
}

async function openConfig() {
  const config = vscode.workspace.getConfiguration("youtube-growth-studio");
  const configPath =
    config.get<string>("configPath") || "${workspaceFolder}/config";
  const resolvedPath = configPath.replace(
    "${workspaceFolder}",
    vscode.workspace.workspaceFolders?.[0].uri.fsPath || ""
  );

  const uri = vscode.Uri.file(path.resolve(resolvedPath));

  try {
    await vscode.commands.executeCommand("vscode.openFolder", uri);
  } catch {
    vscode.window.showErrorMessage(
      `Could not open config folder: ${uri.fsPath}`
    );
  }
}

async function validateProject(uri?: vscode.Uri) {
  const targetUri = uri || vscode.window.activeTextEditor?.document.uri;

  if (!targetUri) {
    vscode.window.showErrorMessage("No file selected for validation");
    return;
  }

  outputChannel.appendLine(`Validating project: ${targetUri.fsPath}`);

  try {
    const content = fs.readFileSync(targetUri.fsPath, "utf-8");
    const data = JSON.parse(content);

    // Basic validation
    if (targetUri.fsPath.endsWith(".ygs-project.json")) {
      validateYGSProject(data, targetUri.fsPath);
    } else if (targetUri.fsPath.endsWith("video-config.json")) {
      validateVideoConfig(data, targetUri.fsPath);
    }

    vscode.window.showInformationMessage(
      `✅ Validation passed: ${path.basename(targetUri.fsPath)}`
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    vscode.window.showErrorMessage(`❌ Validation failed: ${message}`);
    outputChannel.appendLine(`Validation error: ${message}`);
  }
}

function validateYGSProject(data: any, filePath: string) {
  if (!data.name || typeof data.name !== "string") {
    throw new Error('Project must have a "name" string field');
  }
  if (!data.version || typeof data.version !== "string") {
    throw new Error('Project must have a "version" string field');
  }
  if (data.channels && !Array.isArray(data.channels)) {
    throw new Error("channels must be an array");
  }
}

function validateVideoConfig(data: any, filePath: string) {
  if (!data.title || typeof data.title !== "string") {
    throw new Error('Video config must have a "title" string field');
  }
  if (
    data.privacyStatus &&
    !["private", "unlisted", "public"].includes(data.privacyStatus)
  ) {
    throw new Error("privacyStatus must be private, unlisted, or public");
  }
  if (data.tags && !Array.isArray(data.tags)) {
    throw new Error("tags must be an array");
  }
}

async function runProductionCheck(uri?: vscode.Uri) {
  const targetUri = uri || vscode.window.activeTextEditor?.document.uri;

  if (!targetUri || !targetUri.fsPath.endsWith(".ygs-project.json")) {
    vscode.window.showErrorMessage(
      "Select a .ygs-project.json file to run production check"
    );
    return;
  }

  outputChannel.appendLine(`Running production check for: ${targetUri.fsPath}`);

  const terminal = vscode.window.createTerminal({
    name: "YGS Production Check",
    cwd: vscode.workspace.workspaceFolders?.[0].uri.fsPath,
  });

  terminal.show();
  terminal.sendText(`npx ygs-production-check ${targetUri.fsPath}`);
}

function startMcpServer() {
  if (mcpServerProcess) {
    vscode.window.showInformationMessage("MCP server is already running");
    return;
  }

  const workspaceRoot = vscode.workspace.workspaceFolders?.[0].uri.fsPath;
  if (!workspaceRoot) {
    vscode.window.showErrorMessage("No workspace folder open");
    return;
  }

  const mcpPath = path.join(workspaceRoot, "servers", "production-mcp");

  if (!fs.existsSync(mcpPath)) {
    vscode.window.showErrorMessage(`MCP server not found at: ${mcpPath}`);
    return;
  }

  outputChannel.appendLine("Starting MCP server...");

  mcpServerProcess = spawn("npm", ["run", "dev"], {
    cwd: mcpPath,
    env: {
      ...process.env,
      YGS_ALLOWED_ROOTS: path.join(workspaceRoot, "projects"),
      NODE_ENV: "development",
    },
  });

  mcpServerProcess.stdout?.on("data", (data) => {
    outputChannel.appendLine(`[MCP] ${data.toString().trim()}`);
  });

  mcpServerProcess.stderr?.on("data", (data) => {
    outputChannel.appendLine(`[MCP ERROR] ${data.toString().trim()}`);
  });

  mcpServerProcess.on("close", (code) => {
    outputChannel.appendLine(`MCP server exited with code ${code}`);
    mcpServerProcess = null;
    vscode.window.showInformationMessage("MCP server stopped");
  });

  mcpServerProcess.on("error", (err) => {
    outputChannel.appendLine(`MCP server error: ${err.message}`);
    vscode.window.showErrorMessage(`MCP server error: ${err.message}`);
    mcpServerProcess = null;
  });

  vscode.window.showInformationMessage("MCP server starting...");
}

function stopMcpServer() {
  if (mcpServerProcess) {
    mcpServerProcess.kill();
    mcpServerProcess = null;
    vscode.window.showInformationMessage("MCP server stopped");
  } else {
    vscode.window.showInformationMessage("MCP server is not running");
  }
}

function openTroubleshooting() {
  const troubleshootingPath = path.join(
    vscode.workspace.workspaceFolders?.[0].uri.fsPath || "",
    "docs",
    "TROUBLESHOOTING.md"
  );

  if (fs.existsSync(troubleshootingPath)) {
    vscode.window.showTextDocument(vscode.Uri.file(troubleshootingPath));
  } else {
    vscode.window.showErrorMessage("Troubleshooting guide not found");
  }
}

class ProjectsTreeDataProvider implements vscode.TreeDataProvider<ProjectTreeItem> {
  private _onDidChangeTreeData: vscode.EventEmitter<
    ProjectTreeItem | undefined | null | void
  > = new vscode.EventEmitter<ProjectTreeItem | undefined | null | void>();
  readonly onDidChangeTreeData: vscode.Event<
    ProjectTreeItem | undefined | null | void
  > = this._onDidChangeTreeData.event;

  refresh(): void {
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element: ProjectTreeItem): vscode.TreeItem {
    return element;
  }

  async getChildren(element?: ProjectTreeItem): Promise<ProjectTreeItem[]> {
    if (!vscode.workspace.workspaceFolders) {
      return [];
    }

    const config = vscode.workspace.getConfiguration("youtube-growth-studio");
    const projectsPath =
      config.get<string>("projectsPath") || "${workspaceFolder}/projects";
    const resolvedPath = projectsPath.replace(
      "${workspaceFolder}",
      vscode.workspace.workspaceFolders[0].uri.fsPath
    );

    if (!fs.existsSync(resolvedPath)) {
      return [
        new ProjectTreeItem(
          "No projects folder found",
          vscode.TreeItemCollapsibleState.None,
          "warning"
        ),
      ];
    }

    if (!element) {
      // Root level - list projects
      const entries = fs.readdirSync(resolvedPath, { withFileTypes: true });
      return entries
        .filter((entry) => entry.isDirectory())
        .map(
          (entry) =>
            new ProjectTreeItem(
              entry.name,
              vscode.TreeItemCollapsibleState.Collapsed,
              "folder",
              path.join(resolvedPath, entry.name)
            )
        );
    } else {
      // Project level - show project files
      const projectPath = element.projectPath;
      const entries = fs.readdirSync(projectPath, { withFileTypes: true });
      return entries
        .filter(
          (entry) =>
            entry.isFile() &&
            (entry.name.endsWith(".json") || entry.name.endsWith(".md"))
        )
        .map(
          (entry) =>
            new ProjectTreeItem(
              entry.name,
              vscode.TreeItemCollapsibleState.None,
              "file",
              path.join(projectPath, entry.name)
            )
        );
    }
  }
}

class ProjectTreeItem extends vscode.TreeItem {
  constructor(
    public readonly label: string,
    public readonly collapsibleState: vscode.TreeItemCollapsibleState,
    public readonly type: "folder" | "file" | "warning",
    public readonly projectPath?: string
  ) {
    super(label, collapsibleState);

    if (type === "folder") {
      this.iconPath = new vscode.ThemeIcon("folder");
      this.contextValue = "ygsProject";
      this.command = {
        command: "youtube-growth-studio.validateProject",
        title: "Validate Project",
        arguments: [
          vscode.Uri.file(path.join(projectPath || "", ".ygs-project.json")),
        ],
      };
    } else if (type === "file") {
      this.iconPath = new vscode.ThemeIcon("file");
      this.contextValue = "ygsProjectFile";
      this.command = {
        command: "vscode.open",
        title: "Open File",
        arguments: [vscode.Uri.file(projectPath || "")],
      };
    } else {
      this.iconPath = new vscode.ThemeIcon("warning");
    }

    this.tooltip = projectPath
      ? path.relative(
          vscode.workspace.workspaceFolders?.[0].uri.fsPath || "",
          projectPath
        )
      : label;
  }
}
