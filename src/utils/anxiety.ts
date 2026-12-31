export function predict(buffer: ArrayBuffer, inputs: number[]) {
  if (inputs.length !== 17 || !inputs.every(Number.isFinite)) throw Error('Invalid record')
  const data = new DataView(buffer)
  const x = Float32Array.from(inputs)
  let offset = 0, sum = 0
  for (let tree = 0; tree < 100; tree++) {
    const count = data.getUint32(offset, true)
    offset += 4
    let index = 0
    while (true) {
      const p = offset + index * 13
      const feature = data.getInt8(p)
      const value = data.getFloat64(p + 5, true)
      if (feature === -2) {
        sum += value
        break
      }
      const next = x[feature] <= value ? index + 1 : data.getInt32(p + 1, true)
      if (next <= index || next >= count) throw Error('Invalid tree')
      index = next
    }
    offset += count * 13
  }
  if (offset !== buffer.byteLength || !Number.isFinite(sum)) throw Error('Invalid model')
  return Math.max(0, Math.min(10, sum / 100))
}

export function band(score: number) {
  return score < 3.5 ? 'Low' : score <= 6 ? 'Moderate' : 'High'
}

export async function loadModel() {
  const response = await fetch('/anxiety.bin')
  if (!response.ok) throw Error('Unavailable')
  const bytes = await response.arrayBuffer()
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  if (Array.from(digest, n => n.toString(16).padStart(2,'0')).join('') !==
      'e3689ba640535b130ae58db24e56c2263e72901f1e98ce47df184cec602b7a8a') throw Error('Mismatch')
  return bytes
}
