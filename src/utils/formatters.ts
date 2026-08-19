/**
 * Pakistani Transport System formatters & helpers
 */

export function formatPKR(amount: number | undefined | null): string {
  if (amount === undefined || amount === null || isNaN(amount)) return 'Rs. 0';
  return 'Rs. ' + Math.round(amount).toLocaleString('en-PK');
}

export function formatPKRCompact(amount: number): string {
  if (amount >= 10000000) {
    return 'Rs. ' + (amount / 10000000).toFixed(2) + ' Cr';
  }
  if (amount >= 100000) {
    return 'Rs. ' + (amount / 100000).toFixed(2) + ' Lakh';
  }
  if (amount >= 1000) {
    return 'Rs. ' + (amount / 1000).toFixed(1) + 'k';
  }
  return formatPKR(amount);
}

export function formatDate(dateString: string): string {
  if (!dateString) return '-';
  try {
    const parts = dateString.split('-');
    if (parts.length === 3) {
      const year = parts[0];
      const monthIndex = parseInt(parts[1], 10) - 1;
      const day = parts[2];
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${day} ${months[monthIndex] || ''} ${year}`;
    }
    const d = new Date(dateString);
    return isNaN(d.getTime()) ? dateString : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return dateString;
  }
}

export function generateWhatsAppRecoveryMessage(
  customerName: string,
  truckNumber: string,
  biltyNumber: string,
  route: string,
  freightAmount: number,
  pendingAmount: number,
  bankDetails = 'Meezan Bank Ltd | Acc: 01020104829102 | Pak Freight Logistics'
): string {
  const text = `*Assalam-o-Alaikum ${customerName} Sahab,*

Yeh Pak Freight Logistics ki taraf se freight payment balance ka polite reminder hai:

🚛 *Gari No:* ${truckNumber}
📋 *Bilty No:* ${biltyNumber}
📍 *Route:* ${route}
💰 *Total Freight:* ${formatPKR(freightAmount)}
⏳ *Pending Balance Recovery:* *${formatPKR(pendingAmount)}*

Meharbani farma kar pending balance jald az jald transfer farma dain taake gari ka hisaab clear kiya ja sakay.

*Bank Details:*
${bankDetails}

Shukriya,
*Pak Freight Transport Co.*
Karachi - Lahore - Rawalpindi`;

  return encodeURIComponent(text);
}
