with open('agrimatch-nv/assets/js/app-main.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find('Buyer Reviews &amp; Completed Deliveries')
if idx == -1:
    idx = text.find('Buyer Reviews')
print(text[idx-50:idx+2500])
