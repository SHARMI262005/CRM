import json

transcript_path = r'C:\Users\logan\.gemini\antigravity\brain\70389212-c943-4d22-8648-1fe64ea82863\.system_generated\logs\transcript_full.jsonl'

with open(transcript_path, 'r', encoding='utf-8') as f:
    for line in f:
        data = json.loads(line)
        if data.get('type') == 'USER_INPUT' and 'Bizentrix Technologies' in data.get('content', ''):
            content = data['content']
            with open('output.txt', 'w', encoding='utf-8') as out:
                idx = content.find('Phase 3')
                if idx != -1:
                    out.write(content[idx:idx+2000])
            break
