with open('agrimatch-nv/assets/js/app-main.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find('openStakeholderProfileModal(sellerId, sellerName')
print(text[idx:idx+3500])
