# -*- coding: utf-8 -*-
import http.server
import socketserver
import os
import sys
import mimetypes
import re
import json
import time
import html
import ssl
import urllib.request

PORT = 8096
DIRECTORY = os.path.abspath('c:/Users/NVGCHS/Desktop/agrimatch-nv')

mimetypes.init()
mimetypes.add_type('video/mp4', '.mp4')
mimetypes.add_type('video/webm', '.webm')
mimetypes.add_type('image/webp', '.webp')
mimetypes.add_type('application/javascript', '.js')
mimetypes.add_type('text/css', '.css')
mimetypes.add_type('application/json', '.json')

_LIVE_NEWS_CACHE = {'ts': 0, 'items': []}
_LIVE_PAGASA_CACHE = {'ts': 0, 'data': None}
CACHE_TTL_SECONDS = 900  # 15 minutes


def _fetch_url_text(url, timeout=12):
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
    }
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, context=ctx, timeout=timeout) as resp:
        return resp.read().decode('utf-8', errors='ignore')


def _scrape_live_news():
    now = time.time()
    if _LIVE_NEWS_CACHE['items'] and (now - _LIVE_NEWS_CACHE['ts']) < CACHE_TTL_SECONDS:
        return _LIVE_NEWS_CACHE['items']

    items = []
    grad_classes = [
        'headline-gradient-emerald',
        'headline-gradient-amber',
        'headline-gradient-cyan',
        'headline-gradient-blue',
        'headline-gradient-orange'
    ]

    # 1. Live scrape DA Cagayan Valley (Region 02 — Nueva Vizcaya & Cagayan Valley)
    try:
        body = _fetch_url_text('https://cagayanvalley.da.gov.ph/', timeout=12)
        parts = body.split('class="rt-holder tpg-post-holder')
        for idx, p in enumerate(parts[1:9]):
            chunk = p[:3500]
            img_m = re.search(r'<img[^>]+src=["\']([^"\']+)["\']', chunk)
            title_m = re.search(r'<h3 class="entry-title"><a[^>]+href=["\']([^"\']+)["\'][^>]*>(.*?)</a></h3>', chunk, re.S)
            author_m = re.search(r'class="author-prefix">By</span><a[^>]*>(.*?)</a>', chunk, re.S)
            date_m = re.search(r'class="tpg-flaticon-calendar[^"]*"></i>\s*<a[^>]*>(.*?)</a>', chunk, re.S)
            if title_m:
                title = html.unescape(re.sub(r'<[^>]+>', '', title_m.group(2)).strip())
                title = re.sub(r'\s+', ' ', title)
                url = title_m.group(1).strip()
                img = img_m.group(1).strip() if img_m else ''
                author = html.unescape(author_m.group(1).strip()) if author_m else 'DA RFO 02'
                date_str = html.unescape(date_m.group(1).strip()) if date_m else 'Latest'
                if title and url:
                    items.append({
                        'id': f'da_rfo2_live_{idx}',
                        'source': 'DA Cagayan Valley (Region 02)',
                        'sourceTag': 'DA Region 02',
                        'sourceClass': 'badge-da',
                        'category': 'GOOD NEWS',
                        'date': date_str,
                        'author': f'By {author}',
                        'img': img,
                        'headlineClass': grad_classes[idx % len(grad_classes)],
                        'headline': title,
                        'url': url
                    })
    except Exception as e:
        print(f'[live-news] DA RFO 02 fetch error: {e}')

    # 2. Live GMA News Weather & Agriculture RSS feeds
    gma_feeds = [
        ('https://data.gmanetwork.com/gno/rss/scitech/weather/feed.xml', 'WEATHER NEWS', 'badge-pagasa', 'GMA Weather'),
        ('https://data.gmanetwork.com/gno/rss/money/economy/feed.xml', 'AGRI & MARKET', 'badge-gma', 'GMA News'),
        ('https://data.gmanetwork.com/gno/rss/news/regions/feed.xml', 'REGIONAL NEWS', 'badge-gma', 'GMA Regions'),
    ]
    agri_weather_kw = [
        'weather', 'pagasa', 'rain', 'farm', 'rice', 'corn', 'agri', 'bfar', 'fish',
        'storm', 'typhoon', 'el nino', 'el niño', 'crop', 'cagayan', 'luzon', 'vizcaya',
        'food', 'heat', 'flood', 'landslide', 'drought', 'harvest', 'vegetable', 'market', 'da '
    ]
    gma_added = 0
    for feed_url, cat_label, badge_cls, src_tag in gma_feeds:
        if gma_added >= 4:
            break
        try:
            xml_body = _fetch_url_text(feed_url, timeout=10)
            raw_items = re.findall(r'<item>(.*?)</item>', xml_body, re.S)
            for it in raw_items[:12]:
                if gma_added >= 4:
                    break
                t_m = re.search(r'<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?</title>', it, re.S)
                l_m = re.search(r'<link>(.*?)</link>', it, re.S)
                d_m = re.search(r'<pubDate>(.*?)</pubDate>', it, re.S)
                img_m = re.search(r'(https?://[^\s"\'<>]+\.(?:jpg|jpeg|png|webp))', it, re.I)
                if not t_m or not l_m:
                    continue
                title = html.unescape(t_m.group(1).strip())
                url = l_m.group(1).strip()
                img = img_m.group(1).strip() if img_m else ''
                pub = d_m.group(1).strip() if d_m else ''
                # Format short date from RFC822 e.g. "Thu, 03 Dec 2026 ..."
                short_date = 'Latest'
                dm = re.search(r'\d{1,2}\s+[A-Za-z]{3}\s+\d{4}', pub)
                if dm:
                    short_date = dm.group(0)
                if any(kw in title.lower() for kw in agri_weather_kw) and img:
                    # Insert right after first 2 DA Region 02 articles so user sees mix of DA & Weather news
                    items.append({
                        'id': f'gma_live_{gma_added}',
                        'source': 'GMA Integrated News',
                        'sourceTag': src_tag,
                        'sourceClass': badge_cls,
                        'category': cat_label,
                        'date': short_date,
                        'author': 'GMA News Online',
                        'img': img,
                        'headlineClass': 'headline-gradient-cyan' if cat_label == 'WEATHER NEWS' else 'headline-gradient-amber',
                        'headline': title,
                        'url': url
                    })
                    gma_added += 1
        except Exception as e:
            print(f'[live-news] GMA RSS fetch error ({feed_url}): {e}')

    # Prioritize Nueva Vizcaya / NVAT items first if found
    def _priority(item):
        h = item.get('headline', '').lower()
        if 'nvat' in h or 'nueva vizcaya' in h:
            return 0
        if 'prdp' in h or 'kababaihan' in h or 'fuel assistance' in h:
            return 1
        if item.get('category') == 'WEATHER NEWS':
            return 2
        return 3

    items.sort(key=_priority)

    if items:
        _LIVE_NEWS_CACHE['ts'] = now
        _LIVE_NEWS_CACHE['items'] = items[:10]
    return _LIVE_NEWS_CACHE['items']


def _scrape_live_pagasa():
    now = time.time()
    if _LIVE_PAGASA_CACHE['data'] and (now - _LIVE_PAGASA_CACHE['ts']) < CACHE_TTL_SECONDS:
        return _LIVE_PAGASA_CACHE['data']

    result = {
        'hasActiveTyphoon': False,
        'synopsis': '',
        'source': 'DOST-PAGASA Official',
        'sourceUrl': 'https://bagong.pagasa.dost.gov.ph/weather',
        'tcwsUrl': 'https://bagong.pagasa.dost.gov.ph/tropical-cyclone/severe-weather-bulletin',
        'updatedAt': time.strftime('%Y-%m-%d %H:%M PHT')
    }
    try:
        tc_body = _fetch_url_text('https://bagong.pagasa.dost.gov.ph/tropical-cyclone/severe-weather-bulletin', timeout=10)
        no_tc = ('no active tropical cyclone' in tc_body.lower() or 'there is no active tropical cyclone' in tc_body.lower())
        result['hasActiveTyphoon'] = not no_tc
    except Exception as e:
        print(f'[live-pagasa] TCWS check error: {e}')

    try:
        w_body = _fetch_url_text('https://bagong.pagasa.dost.gov.ph/weather', timeout=10)
        syn = re.search(r'Synopsis.*?<p[^>]*>(.*?)</p>', w_body, re.S | re.I)
        if syn:
            clean_syn = html.unescape(re.sub(r'<[^>]+>', '', syn.group(1)).strip())
            result['synopsis'] = re.sub(r'\s+', ' ', clean_syn)[:260]
    except Exception as e:
        print(f'[live-pagasa] Weather synopsis error: {e}')

    _LIVE_PAGASA_CACHE['ts'] = now
    _LIVE_PAGASA_CACHE['data'] = result
    return result



# ---------------------------------------------------------------------------
# MSN WEATHER (per-municipality) + LIVE COMMUNITY / NEWS-UPDATES FEED
# ---------------------------------------------------------------------------
import base64
import urllib.parse

NV_TOWNS_GEO = {
    'bayombong': ('Bayombong', 16.4833, 121.1500), 'bambang': ('Bambang', 16.3867, 121.1067),
    'solano': ('Solano', 16.5186, 121.1831), 'kayapa': ('Kayapa', 16.3267, 120.9167),
    'aritao': ('Aritao', 16.2958, 121.2036), 'bagabag': ('Bagabag', 16.6000, 121.2667),
    'kasibu': ('Kasibu', 16.3167, 121.4333), 'santafe': ('Santa Fe', 16.1667, 120.9167),
    'dupaxnorte': ('Dupax del Norte', 16.3167, 121.2833), 'dupaxsur': ('Dupax del Sur', 16.2167, 121.1167),
    'quezon': ('Quezon', 16.5167, 121.3167), 'villaverde': ('Villaverde', 16.5833, 121.2000),
    'diadi': ('Diadi', 16.7167, 121.3833), 'castaneda': ('Alfonso Castaneda', 15.8667, 121.3000),
    'ambaguio': ('Ambaguio', 16.5000, 121.0333),
}
_MSN_CACHE = {}
MSN_TTL = 900


def _msn_url(key):
    name, lat, lon = NV_TOWNS_GEO.get(key, NV_TOWNS_GEO['bayombong'])
    loc = {"l": name, "r": "Cagayan Valley", "c": "Philippines", "i": "PH", "g": "en-ph", "x": str(lon), "y": str(lat)}
    b64 = base64.b64encode(json.dumps(loc, separators=(',', ':')).encode('utf-8')).decode('ascii')
    slug = urllib.parse.quote(name.replace(' ', '-'))
    return f'https://www.msn.com/en-ph/weather/forecast/in-{slug},Cagayan-Valley?loc={urllib.parse.quote(b64)}&weadegreetype=C'


def _scrape_msn_weather(key):
    key = key if key in NV_TOWNS_GEO else 'bayombong'
    now = time.time()
    c = _MSN_CACHE.get(key)
    if c and now - c['ts'] < MSN_TTL:
        return c['data']
    url = _msn_url(key)
    d = html.unescape(_fetch_url_text(url, timeout=20))
    m = re.search(r'"currentCondition":\{(.*?)"deepLink"', d, re.S)
    blk = m.group(1) if m else ''

    def g(pat, src=None, default=None):
        mm = re.search(pat, src if src is not None else d)
        return mm.group(1) if mm else default

    temp = g(r'"currentTemperature":"(-?\d+)"', d)
    if temp is None:
        raise RuntimeError('MSN weather payload not found')
    rest = d[m.start():m.start() + 2500] if m else d
    data = {
        'town': NV_TOWNS_GEO[key][0],
        'temp': int(temp),
        'feels': int(g(r'"feels":(-?\d+)', rest, temp)),
        'cap': g(r'"shortCap":"([^"]+)"', rest, 'Cloudy'),
        'humidity': g(r'"humidity":"(\d+)%?"', rest, ''),
        'dewPoint': (g(r'"dewPoint":"(-?\d+)', rest, '') or ''),
        'uv': g(r'"uv":(\d+)', rest, ''),
        'uvDesc': g(r'"uvDesc":"([^"]+)"', rest, ''),
        'aqi': g(r'"aqi":"(\d+)"', rest, ''),
        'aqiSeverity': g(r'"aqiSeverity":"([^"]+)"', rest, ''),
        'precip': g(r'"precipitation":\{"children":"(\d+)%"', rest, ''),
        'windSpeed': g(r'"windSpeedNumber":(\d+)', rest, ''),
        'windGust': g(r'"windGustNumber":(\d+)', rest, ''),
        'baro': g(r'"baro":"(\d+)', rest, ''),
        'visibility': g(r'"visiblity":"(\d+)', rest, ''),
        'isNight': (g(r'"isNight":(true|false)', rest, 'false') == 'true'),
        'url': url,
        'source': 'MSN Weather',
        'fetchedAt': time.strftime('%H:%M PHT'),
    }
    fc = []
    for hi, lo, cap in re.findall(r'"highTemp":(-?\d+),"lowTemp":(-?\d+).{0,500}?"cap":"([^"]+)"', d, re.S)[:7]:
        fc.append({'hi': int(hi), 'lo': int(lo), 'cap': cap})
    days = re.findall(r'"day":\{"dataType":"Date","dataValue":"(\d{4}-\d{2}-\d{2})T', d)
    for i, f in enumerate(fc):
        if i < len(days):
            f['date'] = days[i]
    data['forecast'] = fc
    _MSN_CACHE[key] = {'ts': now, 'data': data}
    return data


def _yt_search(query, newest=False, limit=8):
    sp = 'CAISAhAB' if newest else 'EgIQAQ%253D%253D'
    u = 'https://www.youtube.com/results?sp=' + sp + '&search_query=' + urllib.parse.quote(query)
    body = _fetch_url_text(u, timeout=15)
    mm = re.search(r'ytInitialData\s*=\s*(\{.*?\});</script>', body, re.S)
    out = []
    if not mm:
        return out

    def walk(o):
        if isinstance(o, dict):
            if 'videoRenderer' in o:
                v = o['videoRenderer']
                out.append({
                    'id': v.get('videoId'),
                    'title': ''.join(r.get('text', '') for r in v.get('title', {}).get('runs', [])),
                    'channel': ''.join(r.get('text', '') for r in v.get('ownerText', {}).get('runs', [])),
                    'pub': v.get('publishedTimeText', {}).get('simpleText', ''),
                })
            for x in o.values():
                walk(x)
        elif isinstance(o, list):
            for x in o:
                walk(x)
    try:
        walk(json.loads(mm.group(1)))
    except Exception:
        pass
    return [v for v in out if v['id']][:limit]


_COMM_CACHE = {'ts': 0, 'data': None}


def _recent_pub(pub):
    p = (pub or '').lower()
    if not p:
        return True
    return bool(re.search(r'(second|minute|hour|day|week)', p)) or ('streamed' in p and 'year' not in p and 'month' not in p) or bool(re.search(r'\b[1-4] months? ago', p))


def _yt_post(v, pid, author, aid, role, channel, kind, text_prefix, cat):
    return {
        'id': pid, 'author': author, 'authorId': aid, 'authorRole': role, 'external': True,
        'channel': channel, 'newsKind': kind, 'category': cat, 'town': 'Nueva Vizcaya',
        'time': v.get('pub') or 'Online', 'timestamp': int(time.time() * 1000),
        'text': f"{text_prefix}{v['title']} ({v['channel']})",
        'embedYoutube': v['id'], 'thumb': f"https://i.ytimg.com/vi/{v['id']}/hqdefault.jpg",
        'sourceUrl': f"https://www.youtube.com/watch?v={v['id']}", 'sourceName': 'YouTube • ' + v['channel'],
        'reactions': {'like': 0, 'heart': 0, 'care': 0, 'haha': 0, 'wow': 0, 'sad': 0}, 'comments': []
    }


def _scrape_live_community():
    now = time.time()
    if _COMM_CACHE['data'] and now - _COMM_CACHE['ts'] < 1200:
        return _COMM_CACHE['data']
    posts, stories, music = [], [], []
    news = _scrape_live_news() or []
    today = time.strftime('%Y%m%d')
    base_reacts = lambda: {'like': 0, 'heart': 0, 'care': 0, 'haha': 0, 'wow': 0, 'sad': 0}

    # 1) Official posts from live DA Region 02 + GMA items (each with real photo + link to the specific article)
    for i, n in enumerate(news):
        is_da = n.get('sourceTag') == 'DA Region 02'
        kind = 'Announcements'
        low = n.get('headline', '').lower()
        if n.get('category') == 'WEATHER NEWS' or re.search(r'weather|bagyo|rain|el ni|typhoon|heat|flood', low):
            kind = 'Weather'
        elif re.search(r'presyo|price', low) and not re.search(r'fuel|lpg|gas|oil|pesticide', low):
            kind = 'NVAT Price'
        pid = 'ext_' + re.sub(r'[^a-z0-9]+', '_', n.get('url', str(i)).lower())[-60:]
        posts.append({
            'id': pid,
            'author': 'DA Region 02 (Cagayan Valley)' if is_da else 'GMA Integrated News',
            'authorId': 'ext_da_rfo2' if is_da else 'ext_gma',
            'authorRole': 'Government' if is_da else 'News Partner', 'external': True,
            'channel': 'news', 'newsKind': kind, 'category': 'Official Advisory' if is_da else 'News',
            'town': 'Cagayan Valley', 'time': n.get('date', 'Latest'), 'timestamp': int(now * 1000) - i * 60000,
            'text': n.get('headline', ''), 'img': n.get('img', ''), 'images': [n['img']] if n.get('img') else [],
            'sourceUrl': n.get('url', ''), 'sourceName': n.get('source', ''),
            'reactions': base_reacts(), 'comments': []
        })
        if n.get('img') and len(stories) < 4:
            stories.append({
                'id': f'story_ext_{today}_{i}', 'authorId': 'ext_da_rfo2' if is_da else 'ext_gma',
                'authorName': 'DA Region 02' if is_da else 'GMA News', 'authorRole': 'Government', 'external': True,
                'town': 'Cagayan Valley', 'avatar': 'DA' if is_da else 'GMA', 'mediaUrl': n['img'], 'mediaType': 'image',
                'textOverlay': n.get('headline', '')[:140], 'createdAt': int(now * 1000), 'viewsCount': 0, 'viewers': [],
                'sourceUrl': n.get('url', '')
            })

    # 2) Official PAGASA weather video (embedded from YouTube, newest first)
    try:
        for v in _yt_search('DOST-PAGASA Weather Report Public Weather Forecast', newest=True, limit=10):
            if 'pagasa' in v['channel'].lower():
                posts.append(_yt_post(v, 'ext_yt_pagasa_' + v['id'], 'DOST-PAGASA', 'ext_pagasa', 'Government', 'news', 'Weather', 'Weather forecast: ', 'Weather Update'))
                break
    except Exception as e:
        print('[community] pagasa yt error', e)

    # 3) NVAT / vegetable price video (recent)
    try:
        for v in _yt_search('presyo ng gulay Nueva Vizcaya Bambang NVAT', newest=True, limit=10):
            if _recent_pub(v['pub']):
                posts.append(_yt_post(v, 'ext_yt_price_' + v['id'], v['channel'], 'ext_yt_' + v['id'][:6], 'News Partner', 'news', 'NVAT Price', 'Presyo update: ', 'Price Advisory'))
                break
    except Exception as e:
        print('[community] price yt error', e)

    # 4) Community feed: real farmer / market videos shared from YouTube (curated, with attribution)
    try:
        c = 0
        for v in _yt_search('magsasaka gulay Nueva Vizcaya Kayapa Bambang', newest=False, limit=10):
            posts.append(_yt_post(v, 'ext_yt_comm_' + v['id'], 'AgriMatch NV Curator', 'ext_curator', 'Community', 'community', '', 'Mula sa YouTube: ', 'Harvest News'))
            c += 1
            if c >= 3:
                break
    except Exception as e:
        print('[community] farm yt error', e)

    # 5) Music suggestions for My Day (YouTube audio embeds)
    try:
        for v in _yt_search('no copyright acoustic instrumental background music', newest=False, limit=6)[:5]:
            music.append({'id': v['id'], 'title': v['title'][:60], 'channel': v['channel']})
    except Exception as e:
        print('[community] music yt error', e)

    data = {'posts': posts, 'stories': stories, 'music': music}
    if posts:
        _COMM_CACHE.update({'ts': now, 'data': data})
    return data



def _call_agribee_llm(message, history, ctx_data):
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE

    user_info = ctx_data.get('user') or {}
    prices_str = ctx_data.get('pricesSummary') or ''
    crops_str = ctx_data.get('cropsSummary') or ''
    weather_str = ctx_data.get('weatherSummary') or ''
    orders_str = ctx_data.get('ordersSummary') or ''

    system_prompt = (
        "You are AgriBee, the official real AI agricultural assistant of AgriMatch NV "
        "(Nueva Vizcaya Agricultural Trading & Multi-Agent Intelligence Platform, Philippines). "
        "Be warm, concise, practical, and accurate. Reply in the same language the user uses "
        "(Tagalog, Taglish, English, or Ilocano). Keep answers clear (2-5 short sentences or clean bullet points). "
        "Use the live AgriMatch NV context below when relevant:\n"
        f"- Active User: {user_info.get('name', 'Guest')} ({user_info.get('role', 'Visitor')}, {user_info.get('town', 'Nueva Vizcaya')})\n"
        f"- Live Weather: {weather_str or 'Nueva Vizcaya monitoring active'}\n"
        f"- Live NVAT Bambang Prices: {prices_str or 'Check Marketplace for live rates'}\n"
        f"- Live Marketplace Highlights: {crops_str or '180+ highland & lowland batches'}\n"
        f"- User Active Orders: {orders_str or 'None'}"
    )

    # 1. Optional Google Gemini API if GEMINI_API_KEY is configured in environment
    gemini_key = os.environ.get('GEMINI_API_KEY', '').strip()
    if gemini_key:
        try:
            contents = []
            for h in (history or [])[-8:]:
                role = 'user' if h.get('role') == 'user' else 'model'
                contents.append({'role': role, 'parts': [{'text': str(h.get('content', ''))[:1000]}]})
            contents.append({'role': 'user', 'parts': [{'text': str(message)[:1500]}]})
            g_body = json.dumps({
                'system_instruction': {'parts': [{'text': system_prompt}]},
                'contents': contents
            }).encode('utf-8')
            g_url = f'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={gemini_key}'
            req = urllib.request.Request(g_url, data=g_body, headers={'Content-Type': 'application/json'})
            with urllib.request.urlopen(req, context=ctx, timeout=18) as resp:
                gd = json.loads(resp.read().decode('utf-8'))
                txt = gd['candidates'][0]['content']['parts'][0]['text'].strip()
                if txt:
                    return {'ok': True, 'reply': txt, 'provider': 'Gemini 2.5 Flash AI'}
        except Exception as e:
            print('[agribee-ai] Gemini fallback:', e)

    # 2. Live OpenAI-compatible AI endpoint (works out-of-the-box without API key)
    messages = [{'role': 'system', 'content': system_prompt}]
    for h in (history or [])[-8:]:
        r = 'user' if h.get('role') == 'user' else 'assistant'
        messages.append({'role': r, 'content': str(h.get('content', ''))[:1000]})
    messages.append({'role': 'user', 'content': str(message)[:1500]})

    payload = json.dumps({'model': 'openai', 'messages': messages}).encode('utf-8')
    req = urllib.request.Request(
        'https://text.pollinations.ai/openai',
        data=payload,
        headers={'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0'}
    )
    with urllib.request.urlopen(req, context=ctx, timeout=22) as resp:
        d = json.loads(resp.read().decode('utf-8'))
        txt = (d.get('choices', [{}])[0].get('message', {}).get('content') or '').strip()
        if txt:
            return {'ok': True, 'reply': txt, 'provider': 'AgriBee Live AI'}
    raise RuntimeError('Empty AI reply')


class RangeHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    """
    High-performance HTTP Request Handler with full HTTP 206 Partial Content (Byte Range) support
    and live JSON endpoints for real-time DA RFO 02 / GMA / DOST-PAGASA news and weather advisories.
    """
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, HEAD, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', '*')
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def do_POST(self):
        clean_path = self.path.split('?')[0]
        if clean_path == '/api/agribee-chat':
            try:
                length = int(self.headers.get('Content-Length', 0))
                raw = self.rfile.read(min(length, 65536)).decode('utf-8', errors='ignore')
                body = json.loads(raw) if raw else {}
                msg = (body.get('message') or '').strip()
                if not msg:
                    self._send_json({'ok': False, 'error': 'Empty message'})
                    return
                res = _call_agribee_llm(msg, body.get('history') or [], body.get('context') or {})
                self._send_json(res)
            except Exception as e:
                self._send_json({'ok': False, 'error': str(e)})
            return
        self.send_response(404)
        self.end_headers()



    def _send_json(self, payload, status=200):
        body = json.dumps(payload, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        clean_path = self.path.split('?')[0]
        if clean_path == '/api/live-news':
            try:
                news_items = _scrape_live_news()
                self._send_json({'ok': True, 'count': len(news_items), 'items': news_items})
            except Exception as e:
                self._send_json({'ok': False, 'error': str(e), 'items': []}, status=200)
            return

        if clean_path == '/api/msn-weather':
            try:
                q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
                key = (q.get('town', ['bayombong'])[0] or 'bayombong').lower()
                self._send_json({'ok': True, 'data': _scrape_msn_weather(key)})
            except Exception as e:
                self._send_json({'ok': False, 'error': str(e)})
            return

        if clean_path == '/api/live-community':
            try:
                self._send_json({'ok': True, **_scrape_live_community()})
            except Exception as e:
                self._send_json({'ok': False, 'error': str(e), 'posts': [], 'stories': [], 'music': []})
            return

        if clean_path == '/api/live-pagasa':
            try:
                data = _scrape_live_pagasa()
                self._send_json({'ok': True, 'data': data})
            except Exception as e:
                self._send_json({'ok': False, 'error': str(e)}, status=200)
            return

        range_header = self.headers.get('Range')
        if not range_header or not range_header.startswith('bytes='):
            return super().do_GET()

        path = self.translate_path(self.path)
        if not os.path.exists(path) or os.path.isdir(path):
            return super().do_GET()

        file_size = os.path.getsize(path)
        range_match = re.match(r'bytes=(\d*)-(\d*)', range_header)
        if not range_match:
            return super().do_GET()

        start_str, end_str = range_match.groups()
        start = int(start_str) if start_str else 0
        end = int(end_str) if end_str else file_size - 1

        if start >= file_size or end >= file_size or start > end:
            self.send_response(416)
            self.send_header('Content-Range', f'bytes */{file_size}')
            self.end_headers()
            return

        content_length = (end - start) + 1
        content_type, _ = mimetypes.guess_type(path)
        if not content_type:
            content_type = 'application/octet-stream'

        self.send_response(206)
        self.send_header('Content-Type', content_type)
        self.send_header('Content-Range', f'bytes {start}-{end}/{file_size}')
        self.send_header('Content-Length', str(content_length))
        self.send_header('Cache-Control', 'public, max-age=3600')
        self.end_headers()

        try:
            with open(path, 'rb') as f:
                f.seek(start)
                bytes_to_send = content_length
                chunk_size = 64 * 1024  # 64 KB chunks
                while bytes_to_send > 0:
                    read_len = min(chunk_size, bytes_to_send)
                    data = f.read(read_len)
                    if not data:
                        break
                    self.wfile.write(data)
                    bytes_to_send -= len(data)
        except (ConnectionResetError, BrokenPipeError):
            pass


class ThreadingServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


if __name__ == '__main__':
    server = ThreadingServer(('0.0.0.0', PORT), RangeHTTPRequestHandler)
    print(f'AgriMatch NV High-Performance Range Server running on port {PORT}')
    print(f'Localhost: http://127.0.0.1:{PORT}')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.shutdown()
