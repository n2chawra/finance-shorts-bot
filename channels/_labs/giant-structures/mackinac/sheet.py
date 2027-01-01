import sys
from PIL import Image
n=sys.argv[1];W=Image.new('RGB',(720*len(n),1280))
for i,c in enumerate(n): W.paste(Image.open(f'stills/{c}.png').convert('RGB').resize((720,1280)),(i*720,0))
W.save('stills/_bridge.jpg')
