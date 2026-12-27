# Раскладывает набор в /tmp, где его ищут остальные файлы. Уже лежащие там файлы не трогает.
cd "$(dirname "$0")" && for f in *.py *.js *.sh *.txt; do [ "$f" = setup.sh ] || cp -n "$f" /tmp/; done; echo готово
