with open('agrimatch-nv/assets/js/icons.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find('star:')
print(text[idx:idx+300])
