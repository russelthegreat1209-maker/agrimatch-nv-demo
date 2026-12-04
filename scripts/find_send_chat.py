with open('agrimatch-nv/assets/js/app-main.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find('function sendChatMessage(')
if idx == -1:
    idx = text.find('sendChatMessage(')
print("sendChatMessage at:", idx)
print(text[idx-50:idx+1500])
