with open('agrimatch-nv/assets/js/app-main.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find('function sellerAcceptTawad(')
if idx == -1:
    idx = text.find('sellerAcceptTawad(')
print("sellerAcceptTawad at:", idx)
if idx != -1:
    print(text[idx-50:idx+2500])
