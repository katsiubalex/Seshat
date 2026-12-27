# версия, текст, ветка, заголовок, тело PR
cd /home/user/workspace/katsiubalex/Seshat; A=exam/tools/author
python3 $A/release.py "$1" "$2"; python3 exam/tools/build.py|rg '^!'; node exam/tools/landing.js; node tools/build-content.js 2>/dev/null|tail -1
npm test >/tmp/t.log 2>&1; rg "^# (pass|fail)|^not ok" /tmp/t.log; rg -q "^# fail 0" /tmp/t.log || exit 1
rm -rf $A/__pycache__; test -e exam/_n.html && exit 1
git add -A; git commit -qm "$4

Co-authored-by: Perplexity <noreply@perplexity.ai>"; git push -q -u origin "$3" 2>/dev/null; gh pr create --base main --head "$3" --title "$4" --body-file "$5"
sleep 6; timeout 60 gh pr checks "$3" --watch --interval 5 | tail -1
