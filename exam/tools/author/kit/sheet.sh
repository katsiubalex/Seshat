cd /home/user/workspace/katsiubalex/Seshat; node /tmp/nums4.js $1; (python3 -m http.server 8123 >/dev/null 2>&1 & echo $! >/tmp/h); node /tmp/shotn.js; kill $(cat /tmp/h); rm exam/_n.html
rm -f /tmp/n?.png; python3 -c "
from PIL import Image
i=Image.open('/tmp/n.png');h=i.height;k=-(-h//1250)
for j in range(k): i.crop((0,j*1250,1540,min(h,(j+1)*1250))).save(f'/tmp/n{j}.png')
print(k)"
