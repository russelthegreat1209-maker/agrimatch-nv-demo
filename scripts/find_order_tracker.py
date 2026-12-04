with open('agrimatch-nv/assets/js/app-main.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find('function renderOrderTrackerPanel(')
if idx != -1:
    print(text[idx:idx+2500])
else:
    print("renderOrderTrackerPanel not found as function")
