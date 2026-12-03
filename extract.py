import json
with open(r'C:\Users\logan\.gemini\antigravity\brain\70389212-c943-4d22-8648-1fe64ea82863\.system_generated\logs\transcript.jsonl', 'r', encoding='utf-8') as f:
    for line in f:
        data = json.loads(line)
        if data.get('type') == 'USER_INPUT' and '53. Automation Engine' in data.get('content', ''):
            with open('specs.txt', 'w', encoding='utf-8') as out:
                out.write(data['content'])
