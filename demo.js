/**
 * SmartCommit 演示脚本
 * 
 * 展示如何在代码中调用 SmartCommit 的多 Agent 协作流程
 * 
 * 运行：node examples/demo.js
 */

import { run, quickCommit, quickPR } from '../src/index.js';

async function demo() {
  console.log('🚀 SmartCommit 演示\n');

  // ── 演示 1：完整分析 ─────────────────────────────────
  console.log('─'.repeat(50));
  console.log('📋 演示 1：完整多 Agent 分析');
  console.log('─'.repeat(50) + '\n');

  const fullResult = await run();

  if (fullResult.commit) {
    console.log('Commit Message:');
    console.log(fullResult.commit.message);
    console.log('\nPR 描述长度:', fullResult.pr.length, '字符');
    console.log('分析类别:', fullResult.analysis.category);
    console.log('风险等级:', fullResult.analysis.risk);
    console.log('影响模块:', fullResult.analysis.modules.join(', '));
  } else {
    console.log('当前仓库没有检测到变更。请先修改一些文件再运行。');
  }

  // ── 演示 2：API 调用 ─────────────────────────────────
  console.log('\n' + '─'.repeat(50));
  console.log('🔧 演示 2：独立 Agent 调用');
  console.log('─'.repeat(50) + '\n');

  console.log('可以单独调用任意 Agent：');
  console.log('  import { scan } from "./agents/diffScanner.js";');
  console.log('  import { analyze } from "./agents/changeAnalyzer.js";');
  console.log('  import { generateCommit } from "./agents/messageWriter.js";');
  console.log('\n每个 Agent 独立运行，前一个的输出是后一个的输入。');
}

demo().catch(console.error);
