// 回歸測試：鎖住目前引擎的輸出。快照內容不是「正確答案」的證明，
// 而是讓改動引擎時能看見哪些病人的結果跟著變了；確認變動正確後用
// `pnpm test -u` 更新快照。
import { describe, expect, it } from 'vitest'
import {
  calcAHA,
  calcESC,
  calcNHI,
  calcStatinTable2,
  calcTaiwan,
  computeEffectiveLDL,
  type LipidInput,
  type Table2Input,
} from './lipid-engine'

const base: LipidInput = {
  age: null, sex: 'M', tc: null, ldl: null, ldlSource: null, hdl: null, tg: null, tgmed: 0,
  sbp: null, dbp: null, bpMed: 0, egfr: null, uacr: null, waist: null, smoking: 0, htn: 0,
  fh: 0, fhcad: 0, dm: 0, ascvd: 0, ascvd_multi: 0, imaging_stenosis: 0, ascvdTypes: [],
  cac: null, lpa: null, hscrp: null, statin: '', statinDose: '', eze: 0, fpg: null, hba1c: null, dmMed: 0,
}

const patients: Record<string, LipidInput> = {
  '低風險年輕女性': { ...base, age: 35, sex: 'F', tc: 190, ldl: 115, ldlSource: 'measured', hdl: 60, tg: 90, sbp: 115, dbp: 72, egfr: 105 },
  '糖尿病合併高血壓男性': { ...base, age: 62, tc: 230, ldl: 150, ldlSource: 'measured', hdl: 38, tg: 210, sbp: 148, dbp: 88, bpMed: 1, htn: 1, dm: 1, dmMed: 1, hba1c: 7.8, fpg: 150, egfr: 72, uacr: 45, waist: 96 },
  'ASCVD 已用 statin': { ...base, age: 68, tc: 160, ldl: 82, ldlSource: 'measured', hdl: 42, tg: 150, sbp: 130, dbp: 78, egfr: 58, ascvd: 1, ascvdTypes: ['ACS', 'PCI'], statin: 'atorvastatin', statinDose: '40' },
  '只有 TC/HDL/TG（Friedewald）': { ...base, age: 55, sex: 'F', tc: 260, hdl: 50, tg: 150, sbp: 135, dbp: 85, smoking: 1, fhcad: 1, egfr: 90 },
}

describe('computeEffectiveLDL', () => {
  it('有實測 LDL 時用實測值', () => {
    const r = computeEffectiveLDL(230, 38, 210, 150)
    expect(r).toMatchSnapshot()
  })
  it('沒有 LDL 時以 Friedewald 計算', () => {
    expect(computeEffectiveLDL(260, 50, 150, null)).toMatchSnapshot()
  })
})

describe.each(Object.entries(patients))('%s', (_name, p) => {
  it('台灣 2025', () => expect(calcTaiwan(p)).toMatchSnapshot())
  it('ESC', () => expect(calcESC(p)).toMatchSnapshot())
  it('AHA PREVENT', () => expect(calcAHA(p)).toMatchSnapshot())
  it('健保給付', () => expect(calcNHI(p)).toMatchSnapshot())
})

describe('calcStatinTable2（健保 2.6.1 表二）', () => {
  const t2 = (o: Partial<Table2Input>): Table2Input => ({
    ldl: null, tc: null, hdl: null, age: null, sex: 'M',
    acsPciCabg: false, cvDisease: false, dm: false, htn: false, smoking: false, fhcad: false, ...o,
  })
  it.each([
    ['ACS/PCI/CABG', t2({ ldl: 75, tc: 160, hdl: 40, age: 60, acsPciCabg: true })],
    ['其他心血管疾病', t2({ ldl: 110, tc: 190, hdl: 45, age: 70, cvDisease: true })],
    ['糖尿病', t2({ ldl: 105, tc: 180, hdl: 45, age: 55, dm: true })],
    ['兩個危險因子', t2({ ldl: 135, tc: 210, hdl: 38, age: 50, htn: true, smoking: true })],
    ['無危險因子', t2({ ldl: 165, tc: 250, hdl: 55, age: 40, sex: 'F' })],
  ])('%s', (_name, input) => expect(calcStatinTable2(input)).toMatchSnapshot())
})
