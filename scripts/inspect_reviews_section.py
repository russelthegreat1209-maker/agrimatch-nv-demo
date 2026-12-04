with open('agrimatch-nv/assets/js/app-main.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find("activeTab === 'about'")
idx2 = text.find("activeTab === 'reviews'", idx)
print(text[idx2:idx2+2500])
