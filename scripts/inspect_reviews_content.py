with open('agrimatch-nv/assets/js/app-main.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find("activeTab === 'reviews' ?")
if idx == -1:
    idx = text.find("activeTab === 'reviews'")
print(text[idx:idx+2500])
