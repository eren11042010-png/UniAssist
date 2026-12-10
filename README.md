# UniAssist — शुरुआती Chrome Extension (v0.1)

यह एक शुरुआती UI प्रोटोटाइप है। इसमें Floating Button, Sidebar, Adaptive Theme और पेज के सीमित टेक्स्ट पर आधारित डेमो जवाब हैं।

## इंस्टॉल कैसे करें

1. ZIP फाइल को Extract करें।
2. Chrome में `chrome://extensions` खोलें।
3. ऊपर दाईं ओर **Developer mode** चालू करें।
4. **Load unpacked** पर क्लिक करें।
5. Extract किया हुआ `UniAssist` फोल्डर चुनें।
6. किसी सामान्य HTTPS वेबसाइट को खोलें।
7. Chrome टूलबार में UniAssist एक्सटेंशन आइकन पर क्लिक करें।

## अभी क्या काम करता है?

- एक्सटेंशन आइकन से असिस्टेंट को पेज पर शुरू करना।
- Floating button और Sidebar खोलना/बंद करना।
- सिस्टम के Light/Dark mode के अनुसार Adaptive Theme।
- पेज का title, hostname और सीमित visible text पढ़ना।
- कुछ सवालों के लिए स्थानीय डेमो जवाब देना।

## अभी क्या नहीं है?

- कोई वास्तविक AI API कनेक्शन नहीं है।
- कोई voice input/output नहीं है।
- वेबसाइट पर क्लिक, फॉर्म सबमिट या कोई अन्य कार्रवाई नहीं होती।
- यह सभी वेबसाइटों या browser-internal pages (`chrome://`) पर काम नहीं करेगा।

## सुरक्षा और गोपनीयता

यह prototype किसी सर्वर पर पेज की सामग्री नहीं भेजता। `activeTab` और `scripting` permissions का उपयोग यूज़र द्वारा एक्सटेंशन आइकन क्लिक करने के बाद ही वर्तमान टैब में assistant जोड़ने के लिए किया जाता है।

अगले संस्करण में AI backend जोड़ने से पहले स्पष्ट डेटा-सहमति, न्यूनतम डेटा संग्रह, secrets की server-side सुरक्षा और संवेदनशील कार्रवाइयों के लिए approval flow बनाना आवश्यक है.
