# sh2.sh имя id,id,...  -> /tmp/имя0.png ... без сборки
cd /home/user/workspace/katsiubalex/Seshat; node /tmp/nums4.js $2 >/dev/null; (python3 -m http.server 8123 >/dev/null 2>&1 & echo $! >/tmp/h); sleep .6; node /tmp/shotn.js >/dev/null; kill $(cat /tmp/h); rm -f exam/_n.html
python3 -c "
from PIL import Image
i=Image.open('/tmp/n.png');h=i.height;k=-(-h//1300)
for j in range(k): i.crop((0,j*1300,1540,min(h,(j+1)*1300))).save(f'/tmp/$1{j}.png')
print('$1',k)"
