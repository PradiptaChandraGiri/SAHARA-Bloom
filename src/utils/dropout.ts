export type Forest = { labels: string[], trees: number[][][] }

export function estimate(model: Forest, values: number[]) {
  if (model.labels.join() !== 'Dropout,Enrolled,Graduate' || model.trees.length !== 100 ||
      values.length !== 6 || !values.every(Number.isFinite)) throw Error('Invalid data')
  for (const i of [0,3]) {
    const [total, passed, grade] = values.slice(i,i+3)
    if (![total,passed].every(Number.isInteger) || total < 1 || total > 26 ||
        passed < 0 || passed > total || grade < 0 || grade > 20)
      throw Error('Check enrollment, approvals and grades for both terms.')
  }
  const scores = [0,0,0]
  for (const tree of model.trees) {
    let i = 0
    while (tree[i].length === 3) {
      const [field, threshold, right] = tree[i]
      const next = Math.fround(values[field]) <= threshold ? i+1 : right
      if (next <= i || next >= tree.length) throw Error('Invalid branch')
      i = next
    }
    scores.forEach((_,j)=>{ scores[j] += tree[i][j]/model.trees.length })
  }
  if (!scores.every(v=>v>=0 && v<=1.000001) || Math.abs(scores.reduce((a,b)=>a+b)-1)>1e-6)
    throw Error('Invalid scores')
  return scores
}
