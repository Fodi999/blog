import { fill, type Dict, type Locale } from '@/lib/i18n';
import { dateShort, fmtNum, mind, plural, status } from '@/lib/status';

/** The values texts refer to as {version}, {passed}, {tests} … — formatted for the language. */
export function statusValues(locale: Locale, t: Dict): Record<string, string> {
  return {
    version: status.version,
    versionDate: dateShort(locale, status.versionDate),
    shotsVersion: status.shots.version,
    shotsDate: dateShort(locale, status.shots.date),
    checked: dateShort(locale, status.checked),
    exam: dateShort(locale, status.exam),
    machine: `${status.machine.name}, ${status.machine.ramGb} ${locale === 'ru' ? 'ГБ' : 'GB'}`,
    passed: fmtNum(locale, status.tests.passed),
    failed: fmtNum(locale, status.tests.failed),
    seconds: fmtNum(locale, status.tests.seconds),
    fixed: fmtNum(locale, status.cases.fixed),
    open: fmtNum(locale, status.cases.open),
    rounding: fmtNum(locale, status.cases.openRounding),
    boolean: fmtNum(locale, status.cases.openBoolean),
    other: fmtNum(locale, status.cases.openOther),
    lines: fmtNum(locale, status.kernelLines),
    tests: plural(locale, status.tests.passed, t.plurals.tests),
    autoTests: plural(locale, status.tests.passed, t.plurals.autoTests),
    ops: fmtNum(locale, status.booleans.ops),
    valid: fmtNum(locale, status.booleans.valid),
    invalid: fmtNum(locale, status.booleans.invalid),
    filletCases: fmtNum(locale, status.fillets.cases),
    filletRight: fmtNum(locale, status.fillets.right),
    filletWrong: fmtNum(locale, status.fillets.wrong),
    noBody: fmtNum(locale, status.fillets.noBody),
    correctRefusals: fmtNum(locale, status.fillets.correctRefusals),
  };
}

const pct = (right: number, of: number) => String(Math.round((right / of) * 100));

/** The values the texts about Monge's own model refer to: {lookRight}, {sealedPct}, {weights} … */
export function mindValues(locale: Locale): Record<string, string> {
  const n = (x: number, digits = 0) => fmtNum(locale, x, digits);
  return {
    rules: mind.rules,
    chatVersion: mind.chat.version,
    chatDate: dateShort(locale, mind.chat.date),
    enKinds: n(mind.english.kinds),
    allKinds: n(mind.english.all),
    reader: mind.reader,
    run: mind.reader.match(/(\d+)$/)?.[1] ?? '—',
    rev: mind.rev,
    measured: dateShort(locale, mind.measured),
    weights: n(mind.weightsMln, 2),
    layers: n(mind.layers),
    heads: n(mind.heads),
    width: n(mind.width),
    letters: n(mind.letters),
    fileMb: n(mind.fileMb, 1),
    readFrom: n(mind.readMs[0]),
    readTo: n(mind.readMs[1]),
    gpuSpeedup: n(mind.gpuSpeedup, 1),
    sure: n(mind.sure, 1),
    target: n(mind.target),
    lookPhrases: n(mind.look.phrases),
    lookRight: n(mind.look.right),
    lookAsked: n(mind.look.asked),
    lookPct: pct(mind.look.right, mind.look.phrases),
    sealedPhrases: n(mind.sealed.phrases),
    sealedRight: n(mind.sealed.right),
    sealedPct: pct(mind.sealed.right, mind.sealed.phrases),
    silent: n(mind.look.silent + mind.sealed.silent),
    noAnswer: n(mind.look.noAnswer + mind.sealed.noAnswer),
    refused: n(mind.look.refused + mind.sealed.refused),
    rulesRight: n(mind.rulesAlone.right),
    rulesPct: pct(mind.rulesAlone.right, mind.rulesAlone.phrases),
    genPhrases: n(mind.generator.phrases),
    genRight: n(mind.generator.right),
    genAsked: n(mind.generator.asked),
    genSilent: n(mind.generator.silent),
  };
}

/** A text from the dictionary with the status values filled in. */
export function withStatus(text: string, locale: Locale, t: Dict): string {
  return fill(text, statusValues(locale, t));
}
