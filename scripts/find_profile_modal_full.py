with open('agrimatch-nv/assets/js/app-main.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find('function openStakeholderProfileModal')
if idx == -1:
    idx = text.find('openStakeholderProfileModal(')
print("openStakeholderProfileModal at:", idx)
# search from this idx
idx3 = text.find("activeTab === 'about'", idx)
print("activeTab === about at:", idx3)
print(text[idx3:idx3+1500])
