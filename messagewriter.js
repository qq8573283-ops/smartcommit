/**
 * MessageWriter Agent
 * 
 * 职责：根据分析结果生成符合 Conventional Commits 规范的 Commit Message 和 PR 描述
 * 多 Agent 协作：接收 ChangeAnalyzer 的推理结果，结合上下文进行推理后输出
 */

const CATEGORY_EMOJI = {
  feature: '✨',
  bugfix: '🐛',
  refactor: '♻️',
  docs: '📝',
  style: '💄',
  chore: '🔧',
  other: '📦'
};

const CATEGORY_PREFIX = {
  feature: 'feat',
  bugfix: 'fix',
  refactor: 'refactor',
  docs: 'docs',
  style: 'style',
  chore: 'chore',
  other: 'chore'
};

/**
 * 生成 Commit Message
 * @param {object} analysis - ChangeAnalyzer 的输出
 * @returns {object} { message, body, breaking }
 */
export function generateCommit(analysis) {
  const { category, changes, modules, stats } = analysis;
  const prefix = CATEGORY_PREFIX[category] || 'chore';
  const emoji = CATEGORY_EMOJI[category] || '📦';

  // 从变更路径推断影响范围
  const scope = modules.length === 1 ? modules[0] : 
                modules.length <= 3 ? modules.join(', ') : 'multi-module';

  // 生成简洁的 subject
  const subject = buildSubject(category, changes, stats);

  // 生成 body（推理过程摘要）
  const bodyLines = [];
  bodyLines.push(`${emoji} ${subject}`);
  bodyLines.push('');
  bodyLines.push(`变更范围：${stats.totalChanges} 个文件，${modules.length} 个模块`);
  bodyLines.push(`代码变动：+${stats.addedLines} / -${stats.removedLines}（净 ${stats.netLines} 行）`);
  bodyLines.push('');
  bodyLines.push('主要变更：');
  const displayChanges = changes.slice(0, 8);
  for (const c of displayChanges) {
    const icon = c.status === 'added' ? '🆕' : c.status === 'deleted' ? '🗑️' : '📝';
    bodyLines.push(`  ${icon} ${c.path}`);
  }
  if (changes.length > 8) {
    bodyLines.push(`  ... 还有 ${changes.length - 8} 个文件`);
  }

  const message = `${prefix}(${scope}): ${subject}`;
  const body = bodyLines.join('\n');

  return { message, body, breaking: analysis.risk === 'high' };
}

/**
 * 生成 PR 描述（Markdown）
 * @param {object} analysis - ChangeAnalyzer 的输出
 * @returns {string} Markdown 格式的 PR 描述
 */
export function generatePRDescription(analysis) {
  const { category, changes, modules, stats, reasoning } = analysis;
  const emoji = CATEGORY_EMOJI[category] || '📦';

  const lines = [];
  lines.push(`# ${emoji} PR: ${getCategoryLabel(category)} (${changes.length} 文件变更)`);
  lines.push('');
  lines.push('## 📋 变更摘要');
  lines.push('');
  lines.push(`| 指标 | 数值 |`);
  lines.push(`|------|------|`);
  lines.push(`| 变更文件数 | ${stats.totalChanges} |`);
  lines.push(`| 新增行数 | +${stats.addedLines} |`);
  lines.push(`| 删除行数 | -${stats.removedLines} |`);
  lines.push(`| 净变动 | ${stats.netLines > 0 ? '+' : ''}${stats.netLines} 行 |`);
  lines.push(`| 影响模块 | ${modules.join(', ')} |`);
  lines.push('');
  lines.push('## 🔍 变更详情');
  lines.push('');
  const byModule = {};
  for (const c of changes) {
    if (!byModule[c.module]) byModule[c.module] = [];
    byModule[c.module].push(c);
  }
  for (const [mod, items] of Object.entries(byModule)) {
    lines.push(`### 📁 \`${mod}\``);
    lines.push('');
    for (const item of items) {
      const icon = item.status === 'added' ? '🆕' : item.status === 'deleted' ? '🗑️' : '✏️';
      lines.push(`- ${icon} \`${item.path}\` ${item.risky ? '⚠️ 高风险' : ''}`);
    }
    lines.push('');
  }
  lines.push('## 🧠 Agent 推理过程');
  lines.push('');
  lines.push('```');
  lines.push(reasoning);
  lines.push('```');
  lines.push('');
  lines.push('## ✅ Checklist');
  lines.push('');
  lines.push('- [ ] 代码已自测');
  lines.push('- [ ] 单元测试通过');
  lines.push('- [ ] 文档已更新（如需要）');
  lines.push('');

  return lines.join('\n');
}

function buildSubject(category, changes, stats) {
  const fileCount = changes.length;
  switch (category) {
    case 'feature': return `新增 ${fileCount} 个文件的功能实现`;
    case 'bugfix': return `修复 ${fileCount} 处问题`;
    case 'refactor': return `重构 ${fileCount} 个文件`;
    case 'docs': return `更新 ${fileCount} 个文档`;
    case 'style': return `调整 ${fileCount} 个文件样式`;
    case 'chore': return `更新 ${fileCount} 个配置/依赖`;
    default: return `变更 ${fileCount} 个文件`;
  }
}

function getCategoryLabel(category) {
  const labels = {
    feature: '新功能',
    bugfix: 'Bug 修复',
    refactor: '重构',
    docs: '文档更新',
    style: '样式调整',
    chore: '杂项',
    other: '其他'
  };
  return labels[category] || '变更';
}

export default { generateCommit, generatePRDescription };
