export function formatCurrency(amountUsd, currency = 'USD', exchangeRate = 27500) {
  const numeric = Number(amountUsd) || 0;
  if (currency === 'SOS') {
    const sos = Math.round(numeric * exchangeRate);
    return `${sos.toLocaleString('en-US')} SOS`;
  }
  return `$${numeric.toLocaleString('en-US', {
    minimumFractionDigits: numeric % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDualCurrency(amountUsd, exchangeRate = 27500) {
  const usd = formatCurrency(amountUsd, 'USD', exchangeRate);
  const sos = formatCurrency(amountUsd, 'SOS', exchangeRate);
  return { usd, sos };
}

export function generateId(prefix, existingItems, padLength = 4) {
  let maxNum = 0;
  for (const item of existingItems) {
    const match = String(item.id || '').match(/(\d+)$/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `${prefix}-${String(maxNum + 1).padStart(padLength, '0')}`;
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function nowTimestamp() {
  const d = new Date();
  const date = d.toISOString().slice(0, 10);
  const time = d.toTimeString().slice(0, 8);
  return `${date} ${time}`;
}
