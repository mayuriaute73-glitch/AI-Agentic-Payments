import { createContext, useContext, useState } from 'react';

export const LANGUAGES = [
  { code: 'en', label: 'English', speech: 'en-IN' },
  { code: 'hi', label: 'हिन्दी', speech: 'hi-IN' },
  { code: 'mr', label: 'मराठी', speech: 'mr-IN' },
];

// English text is the key: [Hindi, Marathi]. Missing text stays in English.
const WORDS = {
  'Dashboard': ['डैशबोर्ड', 'डॅशबोर्ड'],
  'Invoices': ['बिल', 'बिले'],
  'Suppliers & POs': ['सप्लायर और PO', 'पुरवठादार आणि PO'],
  'Payment rules': ['भुगतान के नियम', 'पेमेंटचे नियम'],
  'Audit log': ['गतिविधि रिकॉर्ड', 'कामकाजाची नोंद'],
  'Assistant': ['सहायक', 'सहाय्यक'],
  'Log out': ['लॉग आउट', 'लॉग आउट'],
  'Demo data. Mock payments only.': ['डेमो डेटा। भुगतान केवल नकली हैं।', 'डेमो डेटा. पेमेंट फक्त नकली आहेत.'],
  'Upload supplier bill': ['सप्लायर का बिल अपलोड करें', 'पुरवठादाराचे बिल अपलोड करा'],
  'Click here to choose a bill': ['बिल चुनने के लिए यहाँ क्लिक करें', 'बिल निवडण्यासाठी येथे क्लिक करा'],
  'Click to change the file': ['फ़ाइल बदलने के लिए क्लिक करें', 'फाईल बदलण्यासाठी क्लिक करा'],
  'Check bill': ['बिल जाँचें', 'बिल तपासा'],
  'Checking the bill...': ['बिल जाँचा जा रहा है...', 'बिल तपासले जात आहे...'],
  'History and approvals': ['इतिहास और मंज़ूरी', 'इतिहास आणि मंजुरी'],
  'No bills yet.': ['अभी कोई बिल नहीं है।', 'अजून कोणतेही बिल नाही.'],
  'Approve': ['मंज़ूर करें', 'मंजूर करा'],
  'Reject': ['अस्वीकार करें', 'नाकारा'],
  'Paid (mock)': ['भुगतान हुआ (नकली)', 'पैसे दिले (नकली)'],
  'Approved and paid (mock)': ['मंज़ूरी देकर भुगतान हुआ (नकली)', 'मंजुरी देऊन पैसे दिले (नकली)'],
  'STOP: payment paused': ['रुकें: भुगतान रोका गया', 'थांबा: पेमेंट थांबवले आहे'],
  'Blocked': ['ब्लॉक किया गया', 'ब्लॉक केले'],
  'Rejected': ['अस्वीकृत', 'नाकारले'],
  'Verified UPI': ['सत्यापित UPI', 'पडताळलेला UPI'],
  'UPI on this bill': ['इस बिल पर UPI', 'या बिलावरील UPI'],
  'MISMATCH': ['मेल नहीं खाता', 'जुळत नाही'],
  'Call the saved number': ['सेव किए गए नंबर पर कॉल करें', 'सेव्ह केलेल्या नंबरवर कॉल करा'],
  'not saved': ['सेव नहीं है', 'सेव्ह केलेला नाही'],
  'Did you call the supplier on the SAVED number and confirm?': ['क्या आपने सेव किए गए नंबर पर सप्लायर को कॉल करके पुष्टि की?', 'तुम्ही सेव्ह केलेल्या नंबरवर पुरवठादाराला कॉल करून खात्री केली का?'],
  'Paid automatically': ['अपने-आप भुगतान', 'आपोआप पेमेंट'],
  'Approved by you': ['आपने मंज़ूर किए', 'तुम्ही मंजूर केलेली'],
  'Waiting for you': ['आपकी मंज़ूरी बाकी', 'तुमच्या मंजुरीसाठी थांबलेली'],
  'All checks passed': ['सभी जाँच सफल', 'सर्व तपासण्या यशस्वी'],
  'Invoice already submitted': ['यह बिल पहले ही जमा हो चुका है', 'हे बिल आधीच सादर केले आहे'],
  'Same bill is already waiting for approval': ['यही बिल पहले से मंज़ूरी के इंतज़ार में है', 'हेच बिल आधीच मंजुरीच्या प्रतीक्षेत आहे'],
  'Unknown supplier': ['अनजान सप्लायर', 'अनोळखी पुरवठादार'],
  'Bill not read reliably': ['बिल ठीक से पढ़ा नहीं गया', 'बिल नीट वाचता आले नाही'],
  'No matching PO': ['मिलता-जुलता PO नहीं है', 'जुळणारा PO नाही'],
  'Total payments would exceed the PO amount': ['कुल भुगतान PO राशि से ज़्यादा हो जाएगा', 'एकूण पेमेंट PO रकमेपेक्षा जास्त होईल'],
  'Payment details changed: call the saved number': ['भुगतान विवरण बदला है: सेव किए नंबर पर कॉल करें', 'पेमेंट तपशील बदलला आहे: सेव्ह नंबरवर कॉल करा'],
  'Above your auto-pay limit': ['आपकी ऑटो-पे सीमा से ज़्यादा', 'तुमच्या ऑटो-पे मर्यादेपेक्षा जास्त'],
  'Weekly limit exceeded': ['साप्ताहिक सीमा पार', 'साप्ताहिक मर्यादा ओलांडली'],
  'Cash reserve too low': ['न्यूनतम नकद से कम बचेगा', 'किमान रोकड शिल्लक राहणार नाही'],
  'Corrected by owner: checks pass, waiting for your approval': ['सुधार के बाद जाँच सफल, आपकी मंज़ूरी बाकी', 'दुरुस्तीनंतर तपासणी यशस्वी, तुमची मंजुरी बाकी'],
};

const Language = createContext({ lang: 'en', setLang: () => {} });

function savedLanguage() {
  try {
    return localStorage.getItem('lang') || 'en';
  } catch {
    return 'en';
  }
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(savedLanguage);

  function change(code) {
    setLang(code);
    try {
      localStorage.setItem('lang', code);
    } catch { /* the choice just won't be remembered */ }
  }

  return <Language.Provider value={{ lang, setLang: change }}>{children}</Language.Provider>;
}

export function useLanguage() {
  const { lang, setLang } = useContext(Language);
  const column = lang === 'hi' ? 0 : 1;
  const t = text => (lang === 'en' ? text : WORDS[text]?.[column] || text);
  return { lang, setLang, t };
}
