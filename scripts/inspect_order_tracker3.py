with open('agrimatch-nv/assets/js/app-main.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find('trk-action-deck')
print(text[idx+1000:idx+3500])
