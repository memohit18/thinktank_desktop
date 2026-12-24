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

/** Total weight or volume: ("200 ml", 1.5) -> "300 ml", ("100g", 2) -> "200g". */
function scaleMeasure(text: string, qty: number): string | null {
  const match = text.match(/^(\d+(?:\.\d+)?)\s*(g|grams?|ml)\b/i);
  if (!match || Number(match[1]) <= 0) return null;
  const total = Math.round(Number(match[1]) * qty);
  return match[2].toLowerCase() === 'ml' ? `${total} ml` : `${total}g`;
}

function pluralizeUnit(unit: string, amount: number) {
  const trimmed = unit.trim();
  if (!trimmed || amount <= 1) return trimmed;
  // Sizes and spoons stay as they are: "3 large", not "3 larges".
  if (/^(small|medium|large|extra large|tbsp|tsp)$/i.test(trimmed)) return trimmed;
  if (/ies$/i.test(trimmed)) return trimmed;
  if (/s$/i.test(trimmed)) return trimmed;
  if (/ch$/i.test(trimmed) || /sh$/i.test(trimmed) || /x$/i.test(trimmed)) {
    return `${trimmed}es`;
  }
  return `${trimmed}s`;
}

/** Human amount: "150g", "1½ cups", "3 rotis (120g)". */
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
    const measure = scaleMeasure(serving, qty);
    if (measure) return measure;

    // "1 roti (40 g)": count the pieces and scale the weight in brackets.
    const [, label, bracket] = serving.match(/^([^(]*)(?:\(([^)]*)\))?/) ?? [];
    const weight = bracket ? scaleMeasure(bracket.trim(), qty) : null;
    // Keep what the weight refers to: "(80g besan)", "(90g dry)".
    const note = bracket?.trim().replace(/^[\d.]+\s*[a-z]+\s*/i, '');
    const suffix = weight ? ` (${weight}${note ? ` ${note}` : ''})` : '';

    const leading = label?.trim().match(/^(\d+(?:\.\d+)?)\s+(.+)$/);
    if (leading) {
      const base = Number(leading[1]);
      const unit = leading[2].trim();
      if (Number.isFinite(base) && base > 0 && unit) {
        const total = Math.round(base * qty * 100) / 100;
        return `${formatFriendlyNumber(total)} ${pluralizeUnit(unit, total)}${suffix}`;
      }
    }

    if (/^[a-zA-Z]/.test(serving)) {
      return `${formatFriendlyNumber(qty)} ${pluralizeUnit(serving, qty)}`;
    }

    return `${formatFriendlyNumber(qty)} × ${serving}`;
  }

  return qty === 1 ? '1 serving' : `${formatFriendlyNumber(qty)} servings`;
}
