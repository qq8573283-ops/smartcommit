/**
 * DiffScanner Agent
 * 
 * 职责：扫描 Git 工作目录，提取变更文件列表及详细 Diff 内容
 * 能力：解析文件变更类型（新增/修改/删除/重命名），按模块分组
 */

import { execSync } from 'child_process';

/**
 * 扫描当前 Git 仓库的变更
 * @param {string} cwd - 仓库路径
 * @param {boolean} staged - 是否只扫描已暂存的文件
 * @returns {Promise<{files: Array, summary: object}>}
 */
export async function scan(cwd = process.cwd(), staged = false) {
  const target = staged ? '--cached' : '';
  
  // 获取变更文件列表
  const rawStatus = execSync(
    `git diff ${target} --name-status`,
    { cwd, encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024 }
  ).trim();

  if (!rawStatus) {
    return { files: [], summary: { total: 0, added: 0, modified: 0, deleted: 0, renamed: 0 } };
  }

  const files = rawStatus.split('\n').map(line => {
    const [status, ...pathParts] = line.split('\t');
    const path = pathParts.join('\t');
    const type = status.startsWith('A') ? 'added'
      : status.startsWith('M') ? 'modified'
      : status.startsWith('D') ? 'deleted'
      : status.startsWith('R') ? 'renamed'
      : 'other';
    return { status: type, path };
  });

  // 获取详细 Diff
  const rawDiff = execSync(
    `git diff ${target}`,
    { cwd, encoding: 'utf-8', maxBuffer: 50 * 1024 * 1024 }
  );

  // 按文件扩展名分组
  const byExtension = {};
  for (const f of files) {
    const ext = f.path.split('.').pop() || 'noext';
    if (!byExtension[ext]) byExtension[ext] = [];
    byExtension[ext].push(f.path);
  }

  const summary = {
    total: files.length,
    added: files.filter(f => f.status === 'added').length,
    modified: files.filter(f => f.status === 'modified').length,
    deleted: files.filter(f => f.status === 'deleted').length,
    renamed: files.filter(f => f.status === 'renamed').length,
    languages: Object.keys(byExtension).map(ext => ({
      extension: ext,
      count: byExtension[ext].length,
      files: byExtension[ext]
    }))
  };

  return { files, diff: rawDiff, summary };
}

export default { scan };
