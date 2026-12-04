with open('agrimatch-nv/assets/js/app-main.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find("activeTab === 'about'", 126044)
idx2 = text.find("activeTab === 'reviews'", idx + 100)
print("Found second activeTab === 'reviews' at:", idx2)
if idx2 != -1:
    print(text[idx2:idx2+2500])
else:
    # search for closing of modal
    print(text[idx+2000:idx+4500])
