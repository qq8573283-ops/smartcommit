/**
 * ChangeAnalyzer Agent
 * 
 * 职责：对扫描到的 Diff 进行深度分析（长链推理）
 * 分析维度：
 *   1. 变更范围与影响面评估
 *   2. 代码模式识别（bugfix / refactor / feature / docs / style / chore）
 *   3. 依赖关系推断（修改了哪些模块，影响到哪些模块）
 *   4. 风险评级
 */

const CHANGE_PATTERNS = {
  feature: [/feat/i, /add/i, /implement/i, /new /i, /feature/i, /新增/i, /添加/i],
  bugfix: [/fix/i, /bug/i, /issue/i, /hotfix/i, /patch/i, /修复/i, /bug/i],
  refactor: [/refactor/i, /rename/i, /move/i, /restruct/i, /重构/i, /重命名/i],
  docs: [/doc/i, /readme/i, /comment/i, /文档/i],
  style: [/style/i, /css/i, /scss/i, /less/i, /ui/i, /样式/i, /format/i],
  chore: [/config/i, /\.json/, /\.yml/, /\.yaml/, /depend/i, /version/i, /chore/i]
};

const RISK_KEYWORDS = [
  /delete/i, /remove/i, /drop/i, /breaking/i,
  /database/i, /migration/i, /schema/i,
  /security/i, /auth/i, /password/i, /token/i,
  /api\//i, /endpoint/i, /route/i,
  /核心/i, /关键/i, /删除/i
];

/**
 * 分析 Git Diff 内容
 * @param {object} scanResult - DiffScanner 的输出
 * @returns {Promise<object>} 分析结果
 */
export async function analyze(scanResult) {
  const { files, diff, summary } = scanResult;
  
  if (files.length === 0) {
    return { category: 'empty', risk: 'none', reasoning: '无变更发现', changes: [] };
  }

  const changedModules = new Set();
  const changedPaths = new Map();

  // 逐文件分析变更
  const changes = files.map(f => {
    const segments = f.path.split(/[/\\]/);
    const module = segments.length > 1 ? segments[0] : 'root';
    changedModules.add(module);

    // 检测变更类别
    let category = 'other';
    for (const [cat, patterns] of Object.entries(CHANGE_PATTERNS)) {
      if (patterns.some(p => p.test(f.path))) {
        category = cat;
        break;
      }
    }

    // 风险检测
    const isRisky = RISK_KEYWORDS.some(p => p.test(f.path));
    
    return {
      path: f.path,
      status: f.status,
      module,
      category,
      risky: isRisky
    };
  });

  // 变更类别投票
  const categoryVotes = {};
  for (const c of changes) {
    categoryVotes[c.category] = (categoryVotes[c.category] || 0) + 1;
  }

  const primaryCategory = Object.entries(categoryVotes)
    .sort((a, b) => b[1] - a[1])[0]?.[0] || 'other';

  // 变更统计
  const addedLines = (diff.match(/^\+/gm) || []).length;
  const removedLines = (diff.match(/^-/gm) || []).length;

  const reasoning = buildReasoning({
    files,
    summary,
    changes,
    primaryCategory,
    addedLines,
    removedLines,
    changedModules: [...changedModules]
  });

  return {
    category: primaryCategory,
    risk: changes.some(c => c.risky) ? 'high' : 'low',
    reasoning,
    stats: {
      totalChanges: files.length,
      addedLines,
      removedLines,
      netLines: addedLines - removedLines,
      modules: [...changedModules].length
    },
    changes,
    modules: [...changedModules]
  };
}

function buildReasoning(ctx) {
  const lines = [];
  lines.push(`## 变更分析推理过程`);
  lines.push(``);
  lines.push(`### 第一步：范围评估`);
  lines.push(`共检测到 ${ctx.files.length} 个文件变更，分布于 ${ctx.modules.length} 个模块。`);
  lines.push(`新增 ${ctx.summary.added} 个文件，修改 ${ctx.summary.modified} 个文件，删除 ${ctx.summary.deleted} 个文件。`);
  lines.push(`净增 ${ctx.stats.netLines} 行代码（+${ctx.stats.addedLines} / -${ctx.stats.removedLines}）。`);
  lines.push(``);
  lines.push(`### 第二步：类别判定`);
  lines.push(`主要变更类别：${ctx.primaryCategory}`);
  lines.push(``);
  lines.push(`### 第三步：影响分析`);
  if (ctx.changes.some(c => c.risky)) {
    lines.push(`⚠️ 检测到高风险变更：涉及删除、重构、API 或安全相关的文件修改。`);
  }
  lines.push(`影响模块：${ctx.modules.join('、')}`);
  return lines.join('\n');
}

export default { analyze };
