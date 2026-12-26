import { Lesson } from '../models/Workspace.js';

const languages = ['en', 'hi', 'gu'];
const topics = [
  {
    slug: 'shares', titles: ['What is a share?', 'शेयर क्या है?', 'શેર એટલે શું?'],
    text: [
      'A share is a small ownership stake in a business. Its price can rise or fall. Owning several different businesses reduces concentration, but cannot remove all risk. TradeLab uses virtual cash and historical or synthetic prices; no real shares are bought.',
      'शेयर किसी व्यवसाय में छोटा स्वामित्व हिस्सा है। इसकी कीमत बढ़ या घट सकती है। अलग-अलग व्यवसायों में निवेश से एक कंपनी पर निर्भरता घटती है, लेकिन जोखिम पूरी तरह खत्म नहीं होता। TradeLab में आभासी धन और पुराने या काल्पनिक भाव हैं; असली शेयर नहीं खरीदे जाते।',
      'શેર એટલે વ્યવસાયમાં માલિકીનો નાનો હિસ્સો. તેની કિંમત વધી કે ઘટી શકે છે. અલગ વ્યવસાયોમાં રોકાણ કરવાથી એક કંપની પરની નિર્ભરતા ઘટે છે, પણ બધું જોખમ દૂર થતું નથી. TradeLabમાં આભાસી નાણાં અને જૂના કે કાલ્પનિક ભાવ છે; સાચા શેર ખરીદાતા નથી.',
    ],
    quiz: [
      { q: ['What does a share represent?', 'शेयर क्या दर्शाता है?', 'શેર શું દર્શાવે છે?'], options: [['Part ownership', 'A guaranteed return', 'A bank deposit'], ['आंशिक स्वामित्व', 'तय लाभ', 'बैंक जमा'], ['આંશિક માલિકી', 'નક્કી વળતર', 'બેંક થાપણ']] },
      { q: ['What reduces concentration?', 'एक कंपनी पर निर्भरता कैसे घटती है?', 'એક કંપની પરની નિર્ભરતા શું ઘટાડે છે?'], options: [['Different businesses', 'One company only', 'More leverage'], ['अलग व्यवसाय', 'केवल एक कंपनी', 'अधिक मार्जिन'], ['અલગ વ્યવસાયો', 'ફક્ત એક કંપની', 'વધુ માર્જિન']] },
      { q: ['Which money does TradeLab use?', 'TradeLab में कौन सा धन है?', 'TradeLabમાં કયાં નાણાં છે?'], options: [['Virtual cash', 'Your bank balance', 'A real loan'], ['आभासी धन', 'आपका बैंक धन', 'असली कर्ज'], ['આભાસી નાણાં', 'તમારું બેંક બેલેન્સ', 'સાચી લોન']] },
    ],
  },
  {
    slug: 'intraday', titles: ['Intraday and delivery', 'इंट्राडे और डिलीवरी', 'ઇન્ટ્રાડે અને ડિલિવરી'],
    text: [
      'Intraday means opening and closing a trade within the same market session. Delivery can remain open across sessions. Leverage increases exposure and can magnify losses. Daily replay candles are historical sessions, not a live feed; intraday positions close when the replay moves to another session.',
      'इंट्राडे सौदा उसी बाजार सत्र में खुलता और बंद होता है। डिलीवरी सौदा अगले सत्र तक रह सकता है। मार्जिन से निवेश का आकार और नुकसान दोनों बढ़ सकते हैं। दैनिक रीप्ले पुराने सत्र दिखाता है, लाइव बाजार नहीं; नया सत्र आने पर इंट्राडे सौदा बंद होता है।',
      'ઇન્ટ્રાડે સોદો એક જ બજાર સત્રમાં ખૂલે અને બંધ થાય છે. ડિલિવરી સોદો બીજા સત્ર સુધી ચાલુ રહી શકે છે. માર્જિનથી સોદાનું કદ અને નુકસાન બંને વધી શકે છે. દૈનિક રીપ્લે જૂના સત્રો બતાવે છે, જીવંત બજાર નહીં; નવું સત્ર આવતાં ઇન્ટ્રાડે સોદો બંધ થાય છે.',
    ],
    quiz: [
      { q: ['When does an intraday trade close?', 'इंट्राडे सौदा कब बंद होता है?', 'ઇન્ટ્રાડે સોદો ક્યારે બંધ થાય છે?'], options: [['Within the same session', 'After five years', 'Never'], ['उसी सत्र में', 'पांच साल बाद', 'कभी नहीं'], ['એ જ સત્રમાં', 'પાંચ વર્ષ પછી', 'ક્યારેય નહીં']] },
      { q: ['What can leverage magnify?', 'मार्जिन क्या बढ़ा सकता है?', 'માર્જિન શું વધારી શકે છે?'], options: [['Losses as well as gains', 'Only gains', 'Guaranteed income'], ['लाभ और नुकसान दोनों', 'केवल लाभ', 'तय आय'], ['લાભ અને નુકસાન બંને', 'ફક્ત લાભ', 'નક્કી આવક']] },
      { q: ['What does replay show?', 'रीप्ले क्या दिखाता है?', 'રીપ્લે શું બતાવે છે?'], options: [['Historical or synthetic candles', 'Live exchange orders', 'Tomorrow’s certain price'], ['पुराने या काल्पनिक भाव', 'लाइव एक्सचेंज ऑर्डर', 'कल का निश्चित भाव'], ['જૂના કે કાલ્પનિક ભાવ', 'જીવંત એક્સચેન્જ ઓર્ડર', 'આવતીકાલનો ચોક્કસ ભાવ']] },
    ],
  },
  {
    slug: 'stop-loss', titles: ['Understand stop-loss', 'स्टॉप-लॉस समझें', 'સ્ટોપ-લોસ સમજો'],
    text: [
      'A stop-loss is a planned exit when price moves against a trade. It limits a planned loss, but a price gap may cause an exit below that level. Beginners must set a stop-loss below their entry. If both stop-loss and target are touched in one replay candle, TradeLab assumes the stop-loss happened first.',
      'स्टॉप-लॉस विपरीत भाव आने पर सौदा बंद करने का तय स्तर है। भाव में अंतर आने पर सौदा उससे नीचे भी बंद हो सकता है। शुरुआती मोड में खरीद भाव से नीचे स्टॉप-लॉस जरूरी है। एक ही कैंडल में स्टॉप और लक्ष्य दोनों छूने पर TradeLab पहले स्टॉप मानता है।',
      'સ્ટોપ-લોસ એટલે ભાવ વિરુદ્ધ જાય ત્યારે સોદો બંધ કરવાનું નક્કી સ્તર. ભાવમાં ગેપ હોય તો સોદો તેનાથી નીચે પણ બંધ થઈ શકે. શરૂઆતના મોડમાં ખરીદ ભાવથી નીચે સ્ટોપ-લોસ જરૂરી છે. એક જ કેન્ડલમાં સ્ટોપ અને લક્ષ્ય બંને આવે તો TradeLab પહેલાં સ્ટોપ માને છે.',
    ],
    quiz: [
      { q: ['What is a stop-loss?', 'स्टॉप-लॉस क्या है?', 'સ્ટોપ-લોસ શું છે?'], options: [['A planned exit level', 'A profit promise', 'A tax refund'], ['तय निकास स्तर', 'लाभ का वादा', 'कर वापसी'], ['નક્કી બહાર નીકળવાનું સ્તર', 'લાભનું વચન', 'કર પરત']] },
      { q: ['Can a gap change the exit price?', 'क्या भाव का अंतर निकास भाव बदल सकता है?', 'શું ગેપથી બહાર નીકળવાનો ભાવ બદલાય?'], options: [['Yes', 'Never', 'Only on a bank deposit'], ['हां', 'कभी नहीं', 'केवल बैंक जमा में'], ['હા', 'ક્યારેય નહીં', 'ફક્ત બેંક થાપણમાં']] },
      { q: ['Where is a long trade’s stop-loss?', 'खरीद सौदे का स्टॉप कहां है?', 'ખરીદીના સોદાનો સ્ટોપ ક્યાં હોય?'], options: [['Below entry', 'Above target', 'At any negative number'], ['खरीद भाव से नीचे', 'लक्ष्य से ऊपर', 'कोई ऋणात्मक संख्या'], ['ખરીદ ભાવથી નીચે', 'લક્ષ્યથી ઉપર', 'કોઈ ઋણ સંખ્યા']] },
    ],
  },
  {
    slug: 'risk', titles: ['Plan your risk', 'जोखिम की योजना', 'જોખમનું આયોજન'],
    text: [
      'A loss budget is the amount you are prepared to lose on one practice trade. The risk calculator includes estimated charges when finding a share quantity. The five-question risk quiz sets a low, medium or high profile. A high score is not permission to ignore losses; pause after a loss and avoid revenge trading.',
      'नुकसान बजट वह राशि है जो आप एक अभ्यास सौदे में खो सकते हैं। जोखिम कैलकुलेटर शेयर संख्या निकालते समय अनुमानित शुल्क जोड़ता है। पांच सवालों से कम, मध्यम या अधिक जोखिम प्रोफाइल बनती है। अधिक अंक नुकसान की अनदेखी की अनुमति नहीं हैं; नुकसान के बाद रुककर सोचें।',
      'નુકસાન બજેટ એટલે એક અભ્યાસ સોદામાં તમે ગુમાવવા તૈયાર હો તે રકમ. જોખમ કેલ્ક્યુલેટર શેરની સંખ્યામાં અંદાજિત ખર્ચ ગણે છે. પાંચ પ્રશ્નોથી ઓછું, મધ્યમ કે વધુ જોખમ પ્રોફાઇલ બને છે. વધુ ગુણ નુકસાન અવગણવાની પરવાનગી નથી; નુકસાન પછી થોભીને વિચારો.',
    ],
    quiz: [
      { q: ['What is a loss budget?', 'नुकसान बजट क्या है?', 'નુકસાન બજેટ શું છે?'], options: [['A limit for a planned loss', 'A profit guarantee', 'A brokerage bonus'], ['नियोजित नुकसान की सीमा', 'लाभ की गारंटी', 'दलाली बोनस'], ['આયોજિત નુકસાનની મર્યાદા', 'લાભની ખાતરી', 'દલાલી બોનસ']] },
      { q: ['What should share sizing include?', 'शेयर संख्या में क्या जोड़ना चाहिए?', 'શેરની ગણતરીમાં શું સામેલ કરવું?'], options: [['Estimated charges', 'Only the target', 'Only yesterday’s profit'], ['अनुमानित शुल्क', 'केवल लक्ष्य', 'केवल कल का लाभ'], ['અંદાજિત ખર્ચ', 'ફક્ત લક્ષ્ય', 'ફક્ત ગઈકાલનો લાભ']] },
      { q: ['What is useful after a loss?', 'नुकसान के बाद क्या उपयोगी है?', 'નુકસાન પછી શું ઉપયોગી છે?'], options: [['Pause and review the diary', 'Immediately double exposure', 'Ignore the stop-loss'], ['रुकें और डायरी पढ़ें', 'तुरंत दोगुना सौदा', 'स्टॉप की अनदेखी'], ['થોભો અને ડાયરી વાંચો', 'તરત બમણો સોદો', 'સ્ટોપ અવગણો']] },
    ],
  },
  {
    slug: 'charges', titles: ['Charges and net profit', 'शुल्क और शुद्ध लाभ', 'ખર્ચ અને ચોખ્ખો લાભ'],
    text: [
      'Gross profit is price change multiplied by quantity. Net profit subtracts charges. Brokerage, exchange charges, SEBI fees, STT, stamp duty, demat charges and GST may apply. TradeLab displays separate educational estimates. Actual charges depend on the broker and product and can change.',
      'सकल लाभ भाव के अंतर और संख्या का गुणा है। शुद्ध लाभ में से शुल्क घटते हैं। दलाली, एक्सचेंज, SEBI शुल्क, STT, स्टाम्प, डीमैट और GST लग सकते हैं। TradeLab अलग-अलग शैक्षणिक अनुमान दिखाता है। असली शुल्क ब्रोकर और उत्पाद पर निर्भर हैं और बदल सकते हैं।',
      'કુલ લાભ એટલે ભાવનો ફેરફાર ગુણ્યા સંખ્યા. ચોખ્ખા લાભમાંથી ખર્ચ બાદ થાય છે. દલાલી, એક્સચેન્જ, SEBI ખર્ચ, STT, સ્ટેમ્પ, ડીમેટ અને GST લાગી શકે. TradeLab અલગ શૈક્ષણિક અંદાજ બતાવે છે. સાચો ખર્ચ બ્રોકર અને ઉત્પાદન પર આધારિત છે અને બદલાઈ શકે છે.',
    ],
    quiz: [
      { q: ['How is net profit found?', 'शुद्ध लाभ कैसे निकलता है?', 'ચોખ્ખો લાભ કેવી રીતે મળે?'], options: [['Gross profit minus charges', 'Gross profit plus charges', 'Target multiplied by fees'], ['सकल लाभ घटा शुल्क', 'सकल लाभ जोड़ शुल्क', 'लक्ष्य गुणा शुल्क'], ['કુલ લાભ બાદ ખર્ચ', 'કુલ લાભ વત્તા ખર્ચ', 'લક્ષ્ય ગુણ્યા ખર્ચ']] },
      { q: ['Can charges exist on both sides?', 'क्या दोनों तरफ शुल्क हो सकते हैं?', 'શું બંને બાજુ ખર્ચ થઈ શકે?'], options: [['Yes, depending on the charge', 'Never', 'Only when profit is positive'], ['हां, शुल्क के अनुसार', 'कभी नहीं', 'केवल लाभ होने पर'], ['હા, ખર્ચના પ્રકાર મુજબ', 'ક્યારેય નહીં', 'ફક્ત લાભ થાય ત્યારે']] },
      { q: ['Are the displayed charges universal?', 'क्या दिखाए शुल्क सभी पर समान हैं?', 'શું બતાવેલ ખર્ચ સર્વત્ર સમાન છે?'], options: [['No, they are estimates', 'Yes, forever', 'They are guaranteed refunds'], ['नहीं, ये अनुमान हैं', 'हां, हमेशा', 'ये तय वापसी हैं'], ['ના, તે અંદાજ છે', 'હા, કાયમ', 'તે નક્કી પરત છે']] },
    ],
  },
  {
    slug: 'mutual-funds', titles: ['Mutual fund basics', 'म्यूचुअल फंड की बातें', 'મ્યુચ્યુઅલ ફંડની સમજ'],
    text: [
      'A mutual fund pools money across investments. NAV is the net asset value per unit. Units multiplied by NAV gives an estimated value. Compare a fund’s category, dates and annualized historical returns. Past returns do not guarantee future returns. This app reads NAV history from MFapi.in.',
      'म्यूचुअल फंड कई निवेशों में धन लगाता है। NAV प्रति यूनिट शुद्ध संपत्ति मूल्य है। यूनिट गुणा NAV से अनुमानित मूल्य मिलता है। श्रेणी, तारीख और सालाना ऐतिहासिक रिटर्न की तुलना करें। पुराना रिटर्न भविष्य की गारंटी नहीं है। ऐप MFapi.in से NAV लेता है।',
      'મ્યુચ્યુઅલ ફંડ અનેક રોકાણોમાં નાણાં મૂકે છે. NAV એટલે પ્રતિ યુનિટ ચોખ્ખું સંપત્તિ મૂલ્ય. યુનિટ ગુણ્યા NAVથી અંદાજિત મૂલ્ય મળે છે. શ્રેણી, તારીખ અને વાર્ષિક ઐતિહાસિક વળતરની સરખામણી કરો. જૂનું વળતર ભવિષ્યની ખાતરી નથી. એપ MFapi.inમાંથી NAV લે છે.',
    ],
    quiz: [
      { q: ['What is NAV?', 'NAV क्या है?', 'NAV શું છે?'], options: [['Net asset value per unit', 'A guaranteed dividend', 'A stock order'], ['प्रति यूनिट शुद्ध संपत्ति मूल्य', 'तय लाभांश', 'शेयर ऑर्डर'], ['પ્રતિ યુનિટ ચોખ્ખું સંપત્તિ મૂલ્ય', 'નક્કી ડિવિડન્ડ', 'શેર ઓર્ડર']] },
      { q: ['Do past returns guarantee future returns?', 'क्या पुराना रिटर्न भविष्य की गारंटी है?', 'શું જૂનું વળતર ભવિષ્યની ખાતરી છે?'], options: [['No', 'Always', 'Only if the chart is green'], ['नहीं', 'हमेशा', 'केवल हरा चार्ट हो तो'], ['ના', 'હંમેશાં', 'ફક્ત ચાર્ટ લીલો હોય તો']] },
      { q: ['How is a holding valued?', 'होल्डिंग का मूल्य कैसे निकलता है?', 'હોલ્ડિંગનું મૂલ્ય કેવી રીતે મળે?'], options: [['Units multiplied by NAV', 'Units divided by time', 'Only the purchase date'], ['यूनिट गुणा NAV', 'यूनिट भाग समय', 'केवल खरीद तारीख'], ['યુનિટ ગુણ્યા NAV', 'યુનિટ ભાગ સમય', 'ફક્ત ખરીદ તારીખ']] },
    ],
  },
  {
    slug: 'sip', titles: ['SIP and long-term goals', 'SIP और लंबे लक्ष्य', 'SIP અને લાંબા ગાળાનાં લક્ષ્યો'],
    text: [
      'A SIP is a recurring investment contribution. The goal planner estimates a beginning-of-month contribution from a target, years and an assumed annual return. At a zero return, target divided by months is the monthly amount. Returns are uncertain; revisit the plan when your situation changes.',
      'SIP नियमित निवेश योगदान है। लक्ष्य कैलकुलेटर राशि, साल और अनुमानित सालाना रिटर्न से महीने की शुरुआत का योगदान निकालता है। शून्य रिटर्न पर लक्ष्य को महीनों से भाग देने पर मासिक राशि मिलती है। रिटर्न अनिश्चित है; परिस्थिति बदलने पर योजना जांचें।',
      'SIP એટલે નિયમિત રોકાણ ફાળો. લક્ષ્ય કેલ્ક્યુલેટર રકમ, વર્ષ અને ધારેલા વાર્ષિક વળતરથી મહિનાની શરૂઆતનો ફાળો ગણે છે. શૂન્ય વળતરે લક્ષ્યને મહિનાથી ભાગતાં માસિક રકમ મળે છે. વળતર અનિશ્ચિત છે; પરિસ્થિતિ બદલાય ત્યારે યોજના તપાસો.',
    ],
    quiz: [
      { q: ['What is a SIP?', 'SIP क्या है?', 'SIP શું છે?'], options: [['A recurring contribution', 'A guaranteed profit', 'An intraday loan'], ['नियमित योगदान', 'तय लाभ', 'इंट्राडे कर्ज'], ['નિયમિત ફાળો', 'નક્કી લાભ', 'ઇન્ટ્રાડે લોન']] },
      { q: ['Which return does a planner use?', 'कैलकुलेटर कौन सा रिटर्न लेता है?', 'કેલ્ક્યુલેટર કયું વળતર લે છે?'], options: [['An assumption', 'A certainty', 'A promised price'], ['एक अनुमान', 'निश्चित परिणाम', 'वादा किया भाव'], ['એક ધારણા', 'ચોક્કસ પરિણામ', 'વચન આપેલો ભાવ']] },
      { q: ['At zero return, monthly amount is…', 'शून्य रिटर्न पर मासिक राशि है…', 'શૂન્ય વળતરે માસિક રકમ છે…'], options: [['Target divided by months', 'Target multiplied by months', 'Always zero'], ['लक्ष्य भाग महीने', 'लक्ष्य गुणा महीने', 'हमेशा शून्य'], ['લક્ષ્ય ભાગ મહિના', 'લક્ષ્ય ગુણ્યા મહિના', 'હંમેશાં શૂન્ય']] },
    ],
  },
];

export const defaultLessons = topics.flatMap((topic) => languages.map((language, languageIndex) => ({
  slug: topic.slug, language, title: topic.titles[languageIndex], text: topic.text[languageIndex],
  quiz: topic.quiz.map((item, index) => {
    const options = [...item.options[languageIndex]];
    const correct = options.shift();
    options.splice(index, 0, correct);
    return { question: item.q[languageIndex], options, answer: index, explanation: topic.text[languageIndex] };
  }),
})));

export async function seedLessons() {
  for (const lesson of defaultLessons) {
    await Lesson.updateOne({ slug: lesson.slug, language: lesson.language }, { $setOnInsert: lesson }, { upsert: true });
  }
}
