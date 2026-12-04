with open('agrimatch-nv/assets/js/app-main.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find('function sellerDeclineTawad(')
if idx == -1:
    idx = text.find('sellerDeclineTawad(')
print("sellerDeclineTawad at:", idx)
if idx != -1:
    print(text[idx-50:idx+2500])
