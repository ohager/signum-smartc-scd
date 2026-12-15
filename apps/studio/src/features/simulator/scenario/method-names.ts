import { scanSymbols } from "@/features/smartc-editor/language/symbol-scanner";

/*
 * Method codes by name (#50): a message's first long matched against the contract's
 * `#define`s. Defines for map keys, errors, statuses and testbed initializers often share
 * values with methods, so they only name a code when nothing else does.
 */

export interface MethodDefine {
  name: string;
  value: string; // signed decimal
  line: number;
}

const EXCLUDED = /^(MAP_|ERROR_|STATUS_|TESTBED_)/;
const LITERAL = /^-?(0x[0-9a-f]+|\d+)$/i;

export function methodDefines(source: string): MethodDefine[] {
  return scanSymbols(source)
    .macros.filter((m) => !m.params && m.value !== undefined && LITERAL.test(m.value.trim()))
    .map((m) => {
      const v = m.value!.trim();
      const negative = v.startsWith("-");
      const magnitude = BigInt(negative ? v.slice(1) : v);
      return { name: m.name, value: BigInt.asIntN(64, negative ? -magnitude : magnitude).toString(), line: m.line };
    });
}

export function methodChoices(defines: MethodDefine[]): MethodDefine[] {
  return defines.filter((d) => !EXCLUDED.test(d.name));
}

export function resolveMethod(value: string, defines: MethodDefine[]): { name: string; others: string[] } | null {
  const matches = defines.filter((d) => d.value === value);
  const preferred = methodChoices(matches);
  const [first, ...others] = (preferred.length ? preferred : matches).map((d) => d.name);
  return first === undefined ? null : { name: first, others };
}
