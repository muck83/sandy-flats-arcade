import sys
from PIL import Image
o,*f=sys.argv[1:];im=[Image.open(x).convert('RGB') for x in f];W=max(i.width for i in im);c=Image.new('RGB',(W,sum(i.height for i in im)));y=0
for i in im:c.paste(i,(0,y));y+=i.height
c.save(o)
