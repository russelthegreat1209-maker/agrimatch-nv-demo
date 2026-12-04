with open('agrimatch-nv/assets/js/app-main.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = 0
while True:
    idx = text.find('openStakeholderProfileModal', idx)
    if idx == -1: break
    print(text[max(0, idx-50):min(len(text), idx+100)])
    print("---")
    idx += 25
