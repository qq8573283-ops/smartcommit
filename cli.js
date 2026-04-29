#!/usr/bin/env node
/**
 * SmartCommit CLI
 * 
 * 用法：
 *   smartcommit              # 完整分析 + 输出 Commit + PR
 *   smartcommit --commit     # 只输出 Commit Message
 *   smartcommit --pr         # 只输出 PR 描述
 *   smartcommit --staged     # 只分析暂存区
 *   smartcommit --json       # JSON 格式输出
 */

import { run, quickCommit, quickPR } from './orchestrator.js';

const args = process.argv.slice(2);
const flags = {
  commit: args.includes('--commit'),
  pr: args.includes('--pr'),
  staged: args.includes('--staged'),
  json: args.includes('--json'),
  help: args.includes('--help') || args.includes('-h'),
};

if (flags.help) {
  console.log(`
SmartCommit — AI 多 Agent 协作代码变更分析工具

用法：
  smartcommit [选项]

选项：
  --commit    只输出 Commit Message
  --pr        只输出 PR 描述（Markdown）
  --staged    只分析暂存区变更
  --json      以 JSON 格式输出完整结果
  -h, --help  显示帮助信息

示例：
  smartcommit                 # 完整分析
  smartcommit --commit        # 快速生成 Commit Message
  smartcommit --staged --pr   # 基于暂存区生成 PR 描述
  smartcommit --json          # JSON 输出（适合管道使用）
`);
  process.exit(0);
}

try {
  if (flags.json) {
    const result = await run({ staged: flags.staged });
    console.log(JSON.stringify(result, null, 2));
  } else if (flags.commit) {
    const commit = await quickCommit({ staged: flags.staged });
    if (!commit) {
      console.log('未检测到变更，无法生成 Commit Message。');
      process.exit(1);
    }
    console.log('\n' + '='.repeat(60));
    console.log('  📝 生成的 Commit Message');
    console.log('='.repeat(60) + '\n');
    console.log(commit.message);
    console.log('\n' + '-'.repeat(60) + '\n');
    console.log(commit.body);
    if (commit.breaking) {
      console.log('\n⚠️  检测到高风险变更，建议添加 BREAKING CHANGE 标记。');
    }
  } else if (flags.pr) {
    const pr = await quickPR({ staged: flags.staged });
    if (!pr) {
      console.log('未检测到变更，无法生成 PR 描述。');
      process.exit(1);
    }
    console.log(pr);
  } else {
    // 完整模式
    const result = await run({ staged: flags.staged });
    if (!result.commit) {
      console.log('未检测到任何变更。');
      process.exit(1);
    }

    console.log('\n' + '='.repeat(60));
    console.log('  🔍 SmartCommit 多 Agent 分析报告');
    console.log('='.repeat(60));

    console.log('\n📊 变更概览：');
    console.log(`  • 文件数：${result.scan.summary.total}`);
    console.log(`  • 新增：${result.scan.summary.added}  修改：${result.scan.summary.modified}  删除：${result.scan.summary.deleted}`);
    console.log(`  • 代码变动：+${result.analysis.stats.addedLines} / -${result.analysis.stats.removedLines}`);
    console.log(`  • 影响模块：${result.analysis.modules.join(', ')}`);

    console.log('\n📝 Commit Message：\n');
    console.log(result.commit.message);
    console.log('\n' + '-'.repeat(60) + '\n');
    console.log(result.commit.body);

    console.log('\n' + '='.repeat(60));
    console.log('\n📋 PR 描述（Markdown）：\n');
    console.log(result.pr);

    if (result.commit.breaking) {
      console.log('\n⚠️  检测到高风险变更，建议添加 BREAKING CHANGE 标记。');
    }
  }
} catch (err) {
  console.error('❌ 错误：', err.message);
  process.exit(1);
}
