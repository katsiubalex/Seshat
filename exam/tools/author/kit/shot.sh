# shot.sh N шагов : экраны + схема; ждёт сам
Q=2.$(($1-200)); bash /tmp/shoot.sh $Q $2 >/dev/null 2>&1; python3 -c "
from PIL import Image
i=Image.open('/home/user/workspace/shots/q-evv${Q}light.png');s=i.width/390;i.crop((0,int(100*s),i.width,int(1000*s))).resize((585,1350)).save('/tmp/sc.png')"; echo DONE
