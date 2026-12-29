import { parseInvoice } from './validate.js';

console.log('Text amount:', parseInvoice({ amount: '8,450' }).amount);
console.log('Bad amount:', parseInvoice({ amount: 'eight thousand' }).amount);
console.log('Negative amount:', parseInvoice({ amount: -500 }).amount);
console.log('Bad confidence:', parseInvoice({ confidence: 7 }).confidence);
console.log('Extra field:', parseInvoice({ decision: 'PAY' }).decision);