with open('agrimatch-nv/assets/js/app-main.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find('meetupSchedule: schedule,')
print(text[idx:idx+2500])
