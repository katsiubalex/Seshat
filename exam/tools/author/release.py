#!/usr/bin/env python3
"""Поднимает версию во всех файлах и добавляет запись в CHANGELOG.md. Запуск: release.py <новая версия> '<что изменилось>' [дд.мм.гггг]
Ветку, коммит и PR не трогает."""
import datetime,json,pathlib,re,subprocess,sys
ROOT=pathlib.Path(__file__).resolve().parents[3]
if len(sys.argv)<3 or not re.fullmatch(r'\d+\.\d+\.\d+',sys.argv[1]): sys.exit(__doc__)
new,txt=sys.argv[1:3];day=sys.argv[3] if len(sys.argv)>3 else datetime.date.today().strftime('%d.%m.%Y')
old=json.loads((ROOT/'package.json').read_text())['version'];log=ROOT/'CHANGELOG.md';s=log.read_text()
if old==new or f'\n## {old} ' not in s: sys.exit(f'Версия {old}: уже поднята или её нет в CHANGELOG.md')
for f in subprocess.check_output(['git','grep','-lF',old,'--','*.html','package.json','version.json','ARCHITECTURE.md'],cwd=ROOT,text=True).split():
    p=ROOT/f;p.write_text(p.read_text().replace(old,new))
log.write_text(s.replace(f'\n## {old} ',f'\n## {new} — {day}\n{txt}\n\n## {old} ',1));print(f'{old} -> {new}')
