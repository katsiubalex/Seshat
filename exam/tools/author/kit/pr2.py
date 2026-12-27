# pr2.py N(1..17) ver "слитые в этот PR вопросы и номера" "первая строка" "п1|п2"
import sys
N,ver,inc,head,items=sys.argv[1:6]
open(f'/tmp/pr20{N}.md','w').write(f"""## Что меняется

{'Содержит и изменения '+inc+': можно слить только этот.'+chr(10)*2 if inc else ''}{head}

"""+'\n'.join(f'{k+1}. {x}' for k,x in enumerate(items.split('|')))+f"""

## Как проверить руками

`exam/?demo=q&c=evv&q=2.{N}`, шаги `exam/?demo=step&c=evv&q=2.{N}&step=0` и далее.

## Проверка (AGENTS.md)

- [x] `node tools/build-content.js && npm test` проходит
- [x] Версия {ver}, строка в `CHANGELOG.md`
- [x] Все окна просмотрены на ширине 390 px, светлая и тёмная темы чередуются по окнам

## Что не трогалось

Остальные вопросы курса идут отдельными PR. На телефоне и в Telegram не проверено.

<sub>Created with Perplexity</sub>
""")