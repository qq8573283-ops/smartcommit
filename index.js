/**
 * SmartCommit — AI 多 Agent 协作代码变更分析工具
 * 
 * 三个 Agent 各司其职，通过 Orchestrator 编排协作：
 *   1. DiffScanner  — 扫描 Git Diff
 *   2. ChangeAnalyzer — 长链推理分析变更意图
 *   3. MessageWriter — 生成结构化输出
 */

export { run, quickCommit, quickPR } from './orchestrator.js';
export { scan } from './agents/diffScanner.js';
export { analyze } from './agents/changeAnalyzer.js';
export { generateCommit, generatePRDescription } from './agents/messageWriter.js';
