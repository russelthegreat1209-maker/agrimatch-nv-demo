with open('agrimatch-nv/assets/js/app-main.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = 715906
idx_rev = text.find('activeTab === \'reviews\' ?', idx)
if idx_rev == -1:
    idx_rev = text.find(': `', idx + 4000)
print(text[idx_rev:idx_rev+2500])
