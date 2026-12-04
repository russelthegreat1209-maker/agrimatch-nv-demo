with open('agrimatch-nv/assets/js/app-main.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find('MESSAGES-ORDERS TAWAD ACTIONS WITH STOCK SYNC')
print(text[idx-50:idx+3500])
