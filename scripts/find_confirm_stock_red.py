with open('agrimatch-nv/assets/js/app-main.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find('function confirmOrder(cropId)')
idx2 = text.find('applyStockReductionAndSoldOutCheck(c.id, qty, c.sellerId);', idx)
print("Found at:", idx2)
print(text[idx2-100:idx2+200])
