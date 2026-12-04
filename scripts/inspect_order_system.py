with open('agrimatch-nv/assets/js/app-main.js', 'r', encoding='utf-8') as f:
    text = f.read()

import re
matches = re.findall(r'function\s+([A-Za-z0-9_]*Order[A-Za-z0-9_]*|renderMessages[A-Za-z0-9_]*|openRating[A-Za-z0-9_]*|openRefund[A-Za-z0-9_]*)', text)
print("Order functions in app-main.js:", set(matches))

for word in ['PENDING APPROVAL', 'COMPLETED', 'CANCELLED', 'REFUND', 'TAWAD', 'openTawadModal', 'openBuyModal', 'confirmOrder']:
    cnt = len(re.findall(re.escape(word), text, re.IGNORECASE))
    print(f"'{word}': {cnt} occurrences")
