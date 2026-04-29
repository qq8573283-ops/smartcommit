/**
 * Orchestrator — 多 Agent 协作编排器
 * 
 * 协作流程：
 *   DiffScanner → ChangeAnalyzer → MessageWriter
 *   
 * 每个 Agent 独立运行，前一个的输出是后一个的输入，
 * 最终由 Orchestrator 汇总结果。
 */

import { scan } from './agents/diffScanner.js';
import { analyze } from './agents/changeAnalyzer.js';
import { generateCommit, generatePRDescription } from './agents/messageWriter.js';

/**
 * 执行完整的多 Agent 协作流程
 * @param {object} options
 * @param {string} options.cwd - 仓库路径
 * @param {boolean} options.staged - 是否只分析暂存区
 * @returns {Promise<object>} 完整分析结果
 */
export async function run(options = {}) {
  const { cwd = process.cwd(), staged = false } = options;

  // ── Agent 1: DiffScanner ──────────────────────────────
  const scanResult = await scan(cwd, staged);

  if (scanResult.files.length === 0) {
    return {
      scan: scanResult,
      analysis: null,
      commit: null,
      pr: null,
      message: '未检测到任何变更。'
    };
  }

  // ── Agent 2: ChangeAnalyzer ───────────────────────────
  const analysis = await analyze(scanResult);

  // ── Agent 3: MessageWriter ────────────────────────────
  const commit = generateCommit(analysis);
  const pr = generatePRDescription(analysis);

  return { scan: scanResult, analysis, commit, pr };
}

/**
 * 仅生成 Commit Message（快速模式）
 */
export async function quickCommit(options = {}) {
  const result = await run(options);
  if (!result.commit) return null;
  return result.commit;
}

/**
 * 仅生成 PR 描述
 */
export async function quickPR(options = {}) {
  const result = await run(options);
  if (!result.pr) return null;
  return result.pr;
}

export default { run, quickCommit, quickPR };
