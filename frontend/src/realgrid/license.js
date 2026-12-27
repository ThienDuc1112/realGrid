// A value copied from a JS assignment can retain its quotes and trailing semicolon in dotenv.
export function normalizeLicense(value = '') {
  const raw = value.trim()
  return raw.match(/^(['"])([^'"\r\n]+)\1\s*;?$/)?.[2] ?? raw
}

export const license = normalizeLicense(import.meta.env.VITE_REALGRID_LICENSE)
