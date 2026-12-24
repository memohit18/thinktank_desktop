function formatFriendlyNumber(value: number) {
  const rounded = Math.round(value * 100) / 100;
  const whole = Math.trunc(rounded);
  const frac = Math.round((rounded - whole) * 100) / 100;
  const fracLabel =
    frac === 0
      ? ''
      : frac === 0.25
        ? '¼'
        : frac === 0.5
          ? '½'
          : frac === 0.75
            ? '¾'
            : `.${String(frac).split('.')[1]}`;
  if (!fracLabel) return String(whole);
  if (whole === 0) return fracLabel;
  return `${whole}${fracLabel}`;
}

function parseGramsFromServing(servingSize: string): number | null {
  const match = servingSize.match(/(\d+(?:\.\d+)?)\s*(g|grams?)\b/i);
  if (!match) return null;
  const grams = Number(match[1]);
  return Number.isFinite(grams) && grams > 0 ? grams : null;
}

function pluralizeUnit(unit: string, amount: number) {
  const trimmed = unit.trim();
  if (!trimmed || amount === 1) return trimmed;
  // Sizes are not countable units: "3 large", not "3 larges".
  if (/^(small|medium|large|extra large)$/i.test(trimmed)) return trimmed;
  if (/ies$/i.test(trimmed)) return trimmed;
  if (/s$/i.test(trimmed)) return trimmed;
  if (/ch$/i.test(trimmed) || /sh$/i.test(trimmed) || /x$/i.test(trimmed)) {
    return `${trimmed}es`;
  }
  return `${trimmed}s`;
}

/** Human amount: "150g", "1½ cups", "3 pieces". */
export function formatMealAmount(
  quantity: number,
  servingSize?: string | null,
): string {
  const qty =
    Number.isFinite(quantity) && quantity > 0
      ? Math.round(quantity * 100) / 100
      : 1;
  const serving = servingSize?.trim() || '';

  if (serving) {
    const gramsPerServing = parseGramsFromServing(serving);
    if (gramsPerServing != null) {
      return `${Math.round(gramsPerServing * qty)}g`;
    }

    const leading = serving.match(/^(\d+(?:\.\d+)?)\s+(.+)$/);
    if (leading) {
      const base = Number(leading[1]);
      const unit = leading[2].trim();
      if (Number.isFinite(base) && base > 0 && unit) {
        const total = Math.round(base * qty * 100) / 100;
        return `${formatFriendlyNumber(total)} ${pluralizeUnit(unit, total)}`;
      }
    }

    if (/^[a-zA-Z]/.test(serving)) {
      return `${formatFriendlyNumber(qty)} ${pluralizeUnit(serving, qty)}`;
    }

    return `${formatFriendlyNumber(qty)} × ${serving}`;
  }

  return qty === 1 ? '1 serving' : `${formatFriendlyNumber(qty)} servings`;
}
